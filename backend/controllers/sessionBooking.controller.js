const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const SessionBooking = require('../models/SessionBooking');
const SessionType = require('../models/SessionType');
const GroupSession = require('../models/GroupSession');
const User = require('../models/User');
const { isSlotStillAvailable } = require('../services/availability.service');
const { createBookingOrder, captureBookingOrder, refundBooking } = require('../services/paypalBooking.service');
const stripeService = require('../services/stripe.service');
const googleMeet = require('../services/googleMeet.service');
const emailService = require('../services/email.service');
const {
  bookingConfirmationStudent,
  bookingConfirmationInstructor,
  bookingCancellationEmail,
} = require('../utils/emailTemplates');

exports.createBooking = asyncHandler(async (req, res) => {
  const { sessionTypeId, scheduledAt, groupSessionId, notes, method } = req.body;

  const sessionType = await SessionType.findById(sessionTypeId);
  if (!sessionType) throw new ApiError('Session type not found', 404);
  if (!sessionType.isActive) throw new ApiError('Session type is no longer available', 400);

  const instructor = await User.findById(sessionType.instructor);
  if (!instructor) throw new ApiError('Instructor not found', 404);

  const isGroup = sessionType.mode === 'group';
  let groupSession = null;

  if (isGroup) {
    if (!groupSessionId) throw new ApiError('groupSessionId required for group sessions', 400);
    groupSession = await GroupSession.findById(groupSessionId);
    if (!groupSession) throw new ApiError('Group session not found', 404);
    if (groupSession.status !== 'scheduled') throw new ApiError('Group session is not available', 400);
    if (groupSession.currentParticipants >= groupSession.maxParticipants) {
      throw new ApiError('Group session is full', 400);
    }
    // Check student isn't already booked
    const existing = await SessionBooking.findOne({
      groupSessionId: groupSession._id,
      student: req.user._id,
      status: { $in: ['pending_payment', 'confirmed'] },
    });
    if (existing) throw new ApiError('You are already booked for this session', 400);
  } else {
    if (!scheduledAt) throw new ApiError('scheduledAt required for 1-on-1 sessions', 400);
    const scheduled = new Date(scheduledAt);
    if (scheduled <= new Date(Date.now() + 60 * 60 * 1000)) {
      throw new ApiError('Must book at least 1 hour in advance', 400);
    }
    // Race-condition check
    const available = await isSlotStillAvailable(
      sessionType.instructor,
      scheduled,
      sessionType.durationMinutes
    );
    if (!available) throw new ApiError('This time slot is no longer available', 409);
  }

  const booking = await SessionBooking.create({
    bookingType: isGroup ? 'group' : 'one_on_one',
    groupSessionId: groupSession?._id,
    student: req.user._id,
    instructor: sessionType.instructor,
    sessionType: sessionType._id,
    scheduledAt: isGroup ? groupSession.scheduledAt : new Date(scheduledAt),
    durationMinutes: sessionType.durationMinutes,
    status: sessionType.price === 0 ? 'confirmed' : 'pending_payment',
    amount: sessionType.price,
    currency: sessionType.currency,
    studentNotes: notes,
  });

  // Free session — confirm immediately
  if (sessionType.price === 0) {
    const meetResult = await handleConfirmation(booking, instructor, req.user, sessionType, groupSession);
    const populated = await SessionBooking.findById(booking._id)
      .populate('sessionType', 'title description durationMinutes price currency')
      .populate('instructor', 'name avatar email')
      .populate('student', 'name email');
    return res.status(201).json({
      success: true,
      data: { ...populated.toObject(), meetLink: meetResult?.meetLink || booking.meetLink },
    });
  }

  // Paid session — Stripe (card) or PayPal
  if (method === 'stripe') {
    const session = await stripeService.createBookingCheckoutSession({
      booking,
      title: sessionType.title,
      amount: sessionType.price,
      clientUrl: process.env.CLIENT_URL,
    });
    booking.stripeSessionId = session.id;
    await booking.save();
    return res.status(201).json({
      success: true,
      data: { bookingId: booking._id, url: session.url },
    });
  }

  const returnUrl = `${process.env.CLIENT_URL}/bookings/${booking._id}/success`;
  const cancelUrl = `${process.env.CLIENT_URL}/instructors/${instructor._id}/book`;

  const { orderId, approvalUrl } = await createBookingOrder({
    bookingId: booking._id,
    amount: sessionType.price,
    currency: sessionType.currency,
    returnUrl,
    cancelUrl,
  });

  booking.paypalOrderId = orderId;
  await booking.save();

  res.status(201).json({
    success: true,
    data: { bookingId: booking._id, paypalOrderId: orderId, approvalUrl },
  });
});

// Confirm a Stripe-paid booking after the user returns from Checkout
exports.confirmStripeBooking = asyncHandler(async (req, res) => {
  const booking = await SessionBooking.findById(req.params.id);
  if (!booking) throw new ApiError('Booking not found', 404);
  if (booking.student.toString() !== req.user._id.toString()) throw new ApiError('Not authorized', 403);

  // Idempotent: already confirmed
  if (booking.status === 'confirmed' || booking.status === 'completed') {
    return res.json({ success: true, data: booking });
  }
  if (booking.status !== 'pending_payment') throw new ApiError('Booking is not pending payment', 400);

  const { sessionId } = req.body;
  if (!sessionId || sessionId !== booking.stripeSessionId) throw new ApiError('Invalid session', 400);

  const session = await stripeService.retrieveSession(sessionId);
  if (session.payment_status !== 'paid') throw new ApiError('Payment not completed', 400);

  booking.paidAt = new Date();
  booking.status = 'confirmed';
  await booking.save();

  const sessionType = await SessionType.findById(booking.sessionType);
  const instructor = await User.findById(booking.instructor);
  const student = await User.findById(booking.student);
  const groupSession = booking.groupSessionId ? await GroupSession.findById(booking.groupSessionId) : null;
  await handleConfirmation(booking, instructor, student, sessionType, groupSession);

  const populated = await SessionBooking.findById(booking._id)
    .populate('sessionType', 'title description durationMinutes price currency')
    .populate('instructor', 'name avatar email');
  res.json({ success: true, data: populated });
});

exports.capturePayment = asyncHandler(async (req, res) => {
  const booking = await SessionBooking.findById(req.params.id);
  if (!booking) throw new ApiError('Booking not found', 404);
  if (booking.student.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }
  if (booking.status !== 'pending_payment') {
    throw new ApiError('Booking is not pending payment', 400);
  }

  const { orderId } = req.body;
  if (!orderId || orderId !== booking.paypalOrderId) {
    throw new ApiError('Invalid order ID', 400);
  }

  const { captureId, status } = await captureBookingOrder(orderId);

  if (status !== 'COMPLETED') {
    throw new ApiError(`Payment not completed. Status: ${status}`, 400);
  }

  booking.paypalCaptureId = captureId;
  booking.paidAt = new Date();
  booking.status = 'confirmed';
  await booking.save();

  const sessionType = await SessionType.findById(booking.sessionType);
  const instructor = await User.findById(booking.instructor);
  const student = await User.findById(booking.student);
  const groupSession = booking.groupSessionId
    ? await GroupSession.findById(booking.groupSessionId)
    : null;

  const meetResult = await handleConfirmation(booking, instructor, student, sessionType, groupSession);

  const populated = await SessionBooking.findById(booking._id)
    .populate('sessionType', 'title description durationMinutes price currency')
    .populate('instructor', 'name avatar email');

  res.json({
    success: true,
    data: { ...populated.toObject(), meetLink: meetResult?.meetLink || booking.meetLink },
  });
});

/**
 * Handle post-confirmation: create/update Meet event, send emails, update group counter.
 */
async function handleConfirmation(booking, instructor, student, sessionType, groupSession) {
  let meetResult = null;
  const endTime = new Date(booking.scheduledAt.getTime() + booking.durationMinutes * 60000);

  if (booking.bookingType === 'one_on_one') {
    meetResult = await googleMeet.createMeetEvent({
      title: `[Coursio] ${sessionType.title}`,
      description: `Session with ${student.name}`,
      startTime: booking.scheduledAt,
      endTime,
      attendees: [
        { email: instructor.email, name: instructor.name },
        { email: student.email, name: student.name },
      ],
    });
    if (meetResult) {
      booking.meetLink = meetResult.meetLink;
      booking.googleEventId = meetResult.eventId;
      await booking.save();
    }
  } else if (groupSession) {
    // Add student to existing group Meet event
    if (groupSession.googleEventId) {
      meetResult = await googleMeet.updateMeetEvent(groupSession.googleEventId, {
        attendees: [{ email: student.email, name: student.name }],
      });
    }
    booking.meetLink = groupSession.meetLink;
    booking.googleEventId = groupSession.googleEventId;
    await booking.save();

    groupSession.currentParticipants += 1;
    await groupSession.save();
  }

  // Send confirmation emails
  try {
    const studentEmail = bookingConfirmationStudent({
      studentName: student.name,
      instructorName: instructor.name,
      sessionTitle: sessionType.title,
      scheduledAt: booking.scheduledAt,
      meetLink: booking.meetLink,
      duration: booking.durationMinutes,
    });
    await emailService._send(student.email, studentEmail.subject, studentEmail.html);

    const instrEmail = bookingConfirmationInstructor({
      instructorName: instructor.name,
      studentName: student.name,
      sessionTitle: sessionType.title,
      scheduledAt: booking.scheduledAt,
      meetLink: booking.meetLink,
      studentNotes: booking.studentNotes,
    });
    await emailService._send(instructor.email, instrEmail.subject, instrEmail.html);
  } catch (err) {
    console.error('Failed to send booking confirmation emails:', err.message);
  }

  return meetResult;
}

exports.getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await SessionBooking.find({ student: req.user._id })
    .populate('sessionType', 'title description durationMinutes price currency mode')
    .populate('instructor', 'name avatar email')
    .sort('-scheduledAt');
  res.json({ success: true, data: bookings });
});

exports.getMyInstructorBookings = asyncHandler(async (req, res) => {
  const bookings = await SessionBooking.find({ instructor: req.user._id })
    .populate('sessionType', 'title description durationMinutes price currency mode')
    .populate('student', 'name avatar email')
    .sort('-scheduledAt');
  res.json({ success: true, data: bookings });
});

exports.cancelBooking = asyncHandler(async (req, res) => {
  const booking = await SessionBooking.findById(req.params.id)
    .populate('student', 'name email')
    .populate('instructor', 'name email');
  if (!booking) throw new ApiError('Booking not found', 404);

  const userId = req.user._id.toString();
  if (booking.student._id.toString() !== userId && booking.instructor._id.toString() !== userId) {
    throw new ApiError('Not authorized', 403);
  }
  if (['cancelled', 'refunded', 'completed'].includes(booking.status)) {
    throw new ApiError('Booking cannot be cancelled', 400);
  }

  const sessionType = await SessionType.findById(booking.sessionType);
  const hoursUntil = (booking.scheduledAt.getTime() - Date.now()) / (1000 * 60 * 60);

  let refundAmount = 0;
  if (booking.status === 'confirmed' && booking.paypalCaptureId && booking.amount > 0) {
    if (hoursUntil >= 24) refundAmount = booking.amount;
    else if (hoursUntil >= 12) refundAmount = booking.amount * 0.5;
    // < 12h: no refund

    if (refundAmount > 0) {
      try {
        await refundBooking(booking.paypalCaptureId, refundAmount);
        booking.status = 'refunded';
        booking.refundedAt = new Date();
        booking.refundAmount = refundAmount;
      } catch (err) {
        console.error('Refund failed:', err.message);
        booking.status = 'cancelled';
      }
    } else {
      booking.status = 'cancelled';
    }
  } else {
    booking.status = 'cancelled';
  }

  booking.cancelledAt = new Date();
  booking.cancelledBy = req.user._id;
  booking.cancelReason = req.body.reason || '';
  await booking.save();

  // Handle Meet event
  if (booking.bookingType === 'one_on_one' && booking.googleEventId) {
    await googleMeet.cancelMeetEvent(booking.googleEventId);
  } else if (booking.bookingType === 'group' && booking.groupSessionId) {
    // Remove from group, decrement counter
    const groupSession = await GroupSession.findById(booking.groupSessionId);
    if (groupSession && groupSession.currentParticipants > 0) {
      groupSession.currentParticipants -= 1;
      await groupSession.save();
    }
    if (booking.googleEventId && booking.student.email) {
      await googleMeet.removeAttendeeFromEvent(booking.googleEventId, booking.student.email);
    }
  }

  // Send cancellation emails
  const cancelledByName = userId === booking.student._id.toString()
    ? booking.student.name : booking.instructor.name;

  try {
    for (const party of [booking.student, booking.instructor]) {
      const tmpl = bookingCancellationEmail({
        recipientName: party.name,
        sessionTitle: sessionType?.title || 'Session',
        scheduledAt: booking.scheduledAt,
        refundAmount: party._id.toString() === booking.student._id.toString() ? refundAmount : 0,
        cancelledBy: cancelledByName,
      });
      await emailService._send(party.email, tmpl.subject, tmpl.html);
    }
  } catch (err) {
    console.error('Failed to send cancellation emails:', err.message);
  }

  res.json({ success: true, data: booking });
});

exports.addInstructorNotes = asyncHandler(async (req, res) => {
  const booking = await SessionBooking.findById(req.params.id);
  if (!booking) throw new ApiError('Booking not found', 404);
  if (booking.instructor.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }

  booking.instructorNotes = req.body.notes || '';
  await booking.save();

  res.json({ success: true, data: booking });
});

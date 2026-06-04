const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const GroupSession = require('../models/GroupSession');
const SessionType = require('../models/SessionType');
const SessionBooking = require('../models/SessionBooking');
const googleMeet = require('../services/googleMeet.service');
const emailService = require('../services/email.service');
const { bookingCancellationEmail } = require('../utils/emailTemplates');
const { refundBooking } = require('../services/paypalBooking.service');

exports.createGroupSession = asyncHandler(async (req, res) => {
  const { sessionTypeId, scheduledAt } = req.body;

  const sessionType = await SessionType.findById(sessionTypeId);
  if (!sessionType) throw new ApiError('Session type not found', 404);
  if (sessionType.instructor.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }
  if (sessionType.mode !== 'group') throw new ApiError('Session type must be group mode', 400);

  const scheduled = new Date(scheduledAt);
  if (scheduled <= new Date()) throw new ApiError('Scheduled time must be in the future', 400);

  // Create Meet event immediately
  const endTime = new Date(scheduled.getTime() + sessionType.durationMinutes * 60000);
  const meetResult = await googleMeet.createMeetEvent({
    title: `[Coursio Group] ${sessionType.title}`,
    description: sessionType.description || '',
    startTime: scheduled,
    endTime,
    attendees: [{ email: req.user.email, name: req.user.name }],
  });

  const groupSession = await GroupSession.create({
    instructor: req.user._id,
    sessionType: sessionType._id,
    scheduledAt: scheduled,
    durationMinutes: sessionType.durationMinutes,
    maxParticipants: sessionType.maxParticipants,
    meetLink: meetResult?.meetLink || '',
    googleEventId: meetResult?.eventId || '',
  });

  res.status(201).json({ success: true, data: groupSession });
});

/**
 * Quick-create: instructor posts a meeting in one step.
 * Creates a SessionType behind the scenes, then a GroupSession.
 */
exports.quickCreate = asyncHandler(async (req, res) => {
  const { title, description, scheduledAt, durationMinutes, price, maxParticipants } = req.body;

  if (!title || !scheduledAt || !durationMinutes) {
    throw new ApiError('title, scheduledAt, and durationMinutes are required', 400);
  }

  const scheduled = new Date(scheduledAt);
  if (scheduled <= new Date()) throw new ApiError('Scheduled time must be in the future', 400);

  const duration = Number(durationMinutes);
  if (duration < 15 || duration > 240) throw new ApiError('Duration must be 15–240 minutes', 400);

  const meetingPrice = Number(price) || 0;
  const maxPart = Number(maxParticipants) || 50;

  // Auto-create a session type for this meeting
  const sessionType = await SessionType.create({
    instructor: req.user._id,
    title,
    description: description || '',
    mode: 'group',
    durationMinutes: duration,
    price: meetingPrice,
    maxParticipants: maxPart,
  });

  // Create Meet event
  const endTime = new Date(scheduled.getTime() + duration * 60000);
  const meetResult = await googleMeet.createMeetEvent({
    title: `[Coursio] ${title}`,
    description: description || '',
    startTime: scheduled,
    endTime,
    attendees: [{ email: req.user.email, name: req.user.name }],
  });

  const groupSession = await GroupSession.create({
    instructor: req.user._id,
    sessionType: sessionType._id,
    scheduledAt: scheduled,
    durationMinutes: duration,
    maxParticipants: maxPart,
    meetLink: meetResult?.meetLink || '',
    googleEventId: meetResult?.eventId || '',
  });

  const populated = await GroupSession.findById(groupSession._id)
    .populate('sessionType', 'title description price currency durationMinutes maxParticipants')
    .populate('instructor', 'name avatar');

  res.status(201).json({ success: true, data: populated });
});

/**
 * Browse all upcoming meetings from all instructors (public).
 */
exports.browseAll = asyncHandler(async (req, res) => {
  const now = new Date();
  const sessions = await GroupSession.find({
    status: 'scheduled',
    scheduledAt: { $gt: now },
    $expr: { $lt: ['$currentParticipants', '$maxParticipants'] },
  })
    .populate('sessionType', 'title description price currency durationMinutes')
    .populate('instructor', 'name avatar')
    .sort('scheduledAt')
    .limit(50);

  res.json({ success: true, data: sessions });
});

exports.getInstructorGroupSessions = asyncHandler(async (req, res) => {
  const sessions = await GroupSession.find({ instructor: req.user._id })
    .populate('sessionType', 'title price currency durationMinutes')
    .sort('-scheduledAt');
  res.json({ success: true, data: sessions });
});

exports.getAvailableGroupSessions = asyncHandler(async (req, res) => {
  const { instructorId } = req.params;
  const now = new Date();

  const sessions = await GroupSession.find({
    instructor: instructorId,
    status: 'scheduled',
    scheduledAt: { $gt: now },
    $expr: { $lt: ['$currentParticipants', '$maxParticipants'] },
  })
    .populate('sessionType', 'title description price currency durationMinutes')
    .populate('instructor', 'name avatar')
    .sort('scheduledAt');

  res.json({ success: true, data: sessions });
});

exports.cancelGroupSession = asyncHandler(async (req, res) => {
  const groupSession = await GroupSession.findById(req.params.id).populate('sessionType');
  if (!groupSession) throw new ApiError('Group session not found', 404);
  if (groupSession.instructor.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }
  if (groupSession.status === 'cancelled') throw new ApiError('Already cancelled', 400);

  // Find all confirmed bookings for this group session
  const bookings = await SessionBooking.find({
    groupSessionId: groupSession._id,
    status: { $in: ['confirmed', 'pending_payment'] },
  }).populate('student', 'name email');

  // Refund each confirmed booking
  for (const booking of bookings) {
    if (booking.status === 'confirmed' && booking.paypalCaptureId && booking.amount > 0) {
      try {
        await refundBooking(booking.paypalCaptureId, booking.amount);
        booking.status = 'refunded';
        booking.refundedAt = new Date();
        booking.refundAmount = booking.amount;
      } catch (err) {
        console.error(`Failed to refund booking ${booking._id}:`, err.message);
        booking.status = 'cancelled';
      }
    } else {
      booking.status = 'cancelled';
    }
    booking.cancelledAt = new Date();
    booking.cancelledBy = req.user._id;
    booking.cancelReason = 'Group session cancelled by instructor';
    await booking.save();

    // Send cancellation email
    if (booking.student?.email) {
      const tmpl = bookingCancellationEmail({
        recipientName: booking.student.name,
        sessionTitle: groupSession.sessionType?.title || 'Group Session',
        scheduledAt: groupSession.scheduledAt,
        refundAmount: booking.refundAmount || 0,
        cancelledBy: 'the instructor',
      });
      try { await emailService._send(booking.student.email, tmpl.subject, tmpl.html); } catch {}
    }
  }

  // Cancel Meet event
  if (groupSession.googleEventId) {
    await googleMeet.cancelMeetEvent(groupSession.googleEventId);
  }

  groupSession.status = 'cancelled';
  await groupSession.save();

  res.json({ success: true, message: 'Group session cancelled and attendees refunded' });
});

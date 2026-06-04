const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Payment = require('../models/Payment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const paypalService = require('../services/paypal.service');
const stripeService = require('../services/stripe.service');
const emailService = require('../services/email.service');
const { platformFeeRate } = require('../config/keys');

// ─────────────────────────────────────────────────────────────────────────────
// Helper: upsert enrollment and increment totalStudents only on first enrollment.
// Using new:false → returns null when the doc was just inserted (upserted).
// ─────────────────────────────────────────────────────────────────────────────
async function enrollAndCount(userId, courseId, capturedAmount = 0) {
  const existing = await Enrollment.findOneAndUpdate(
    { student: userId, course: courseId },
    { $setOnInsert: { student: userId, course: courseId, enrollmentType: 'purchased' } },
    { upsert: true, new: false }
  );

  const isNew = !existing; // null = freshly inserted
  const inc = {};
  if (isNew) inc.totalStudents = 1;
  if (capturedAmount > 0) inc.totalRevenue = capturedAmount;
  if (Object.keys(inc).length) {
    await Course.findByIdAndUpdate(courseId, { $inc: inc });
  }
  return isNew;
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create PayPal checkout for a course
// @route   POST /api/payments/checkout/course/:courseId
// ─────────────────────────────────────────────────────────────────────────────
exports.createCourseCheckout = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId).populate('instructor', 'name');
  if (!course) throw new ApiError('Course not found', 404);
  if (!course.isPublished) throw new ApiError('Course is not available', 400);

  // Instructors/admins already have full access to their own course — block self-purchase
  if (course.instructor._id.toString() === req.user._id.toString()) {
    throw new ApiError('You cannot purchase your own course', 400);
  }

  const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
  if (existing) throw new ApiError('You are already enrolled in this course', 400);

  // Free course — enroll directly without payment
  if (course.isFree || !course.price || course.price === 0) {
    await enrollAndCount(req.user._id, course._id);
    return res.json({ success: true, free: true });
  }

  // Paid course — create PayPal order
  // courseId is embedded server-side as custom_id; never accept it from the client
  const { orderId, approvalUrl } = await paypalService.createOrder(course);

  const expectedAmount = course.discountPrice && course.discountPrice < course.price
    ? course.discountPrice : course.price;

  // Persist a pending Payment so capture can resolve courseId without trusting the client
  await Payment.create({
    user:           req.user._id,
    course:         course._id,
    instructor:     course.instructor._id,
    amount:         expectedAmount,
    paymentMethod:  'paypal',
    paymentType:    'one_time',
    paypalOrderId:  orderId,
    status:         'pending',
    // Coursio takes platformFeeRate (default 3%); instructor gets the rest.
    // Derive instructorShare by subtraction so the two always sum to amount.
    platformFee:     +(expectedAmount * platformFeeRate).toFixed(2),
    instructorShare: +(expectedAmount - expectedAmount * platformFeeRate).toFixed(2),
  });

  res.json({ success: true, orderId, approvalUrl });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Capture PayPal payment after user approves on PayPal
// @route   POST /api/payments/paypal/capture
// NOTE: courseId is NOT accepted from the client — resolved from the DB record.
// ─────────────────────────────────────────────────────────────────────────────
exports.capturePaypalPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  if (!orderId) throw new ApiError('orderId required', 400);

  const payment = await Payment.findOne({ paypalOrderId: orderId });
  if (!payment) throw new ApiError('Payment record not found for this order', 404);

  // Idempotent: already completed (webhook may have processed it first)
  if (payment.status === 'completed') {
    return res.json({ success: true, message: 'Payment already processed' });
  }
  if (payment.status !== 'pending') {
    throw new ApiError('Payment is in an invalid state', 400);
  }

  // Ownership check
  if (payment.user.toString() !== req.user._id.toString()) {
    throw new ApiError('Unauthorized', 403);
  }

  // Capture the order on PayPal
  const capture = await paypalService.captureOrder(orderId);
  if (capture.result.status !== 'COMPLETED') {
    await Payment.findByIdAndUpdate(payment._id, { status: 'failed' });
    throw new ApiError('PayPal payment was not completed', 400);
  }

  const captureUnit    = capture.result.purchase_units[0];
  const captureRecord  = captureUnit.payments.captures[0];
  const capturedAmount = parseFloat(captureRecord.amount.value);
  const expectedAmount = payment.amount;

  // Amount validation — reject if PayPal charged a different amount (±$0.01 tolerance)
  if (Math.abs(capturedAmount - expectedAmount) > 0.01) {
    console.error(`[PayPal Capture] Amount mismatch! expected=${expectedAmount} captured=${capturedAmount}`);
    await Payment.findByIdAndUpdate(payment._id, {
      status:              'failed',
      capturedAmount,
      paypalCaptureId:     captureRecord.id,
      paypalCaptureStatus: captureRecord.status,
    });
    throw new ApiError('Payment amount mismatch — please contact support', 400);
  }

  // Atomically mark completed only if still pending (race condition guard)
  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, status: 'pending' },
    {
      status:              'completed',
      paypalCaptureId:     captureRecord.id,
      paypalCaptureStatus: captureRecord.status,
      capturedAmount,
    },
    { new: true }
  );

  if (!updated) {
    // Webhook processed it concurrently — safe to return success
    return res.json({ success: true, message: 'Payment already processed' });
  }

  // Enroll user — increments totalStudents only on a fresh enrollment
  await enrollAndCount(req.user._id, payment.course, capturedAmount);

  // Send payment confirmation email (fire-and-forget)
  (async () => {
    try {
      const course = await Course.findById(payment.course).select('title slug').lean();
      if (course) {
        await emailService.sendPaymentConfirmation(req.user, course, capturedAmount);
      }
    } catch {}
  })();

  res.json({ success: true, message: 'Payment successful — you are now enrolled' });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    PayPal webhook — handles PAYMENT.CAPTURE.COMPLETED
// @route   POST /api/payments/paypal/webhook
// NOTE: req.rawBody is set by server.js raw-body middleware BEFORE express.json().
// ─────────────────────────────────────────────────────────────────────────────
exports.paypalWebhook = asyncHandler(async (req, res) => {
  const rawBody = req.rawBody;
  if (!rawBody || !rawBody.length) {
    console.error('[PayPal Webhook] Empty rawBody — verify server.js raw-body middleware is in place');
    return res.status(400).json({ error: 'Missing raw body' });
  }

  // Verify PayPal signature (requires PAYPAL_WEBHOOK_ID in .env)
  let verified = false;
  try {
    verified = await paypalService.verifyWebhookSignature({ headers: req.headers, rawBody });
  } catch (err) {
    console.error('[PayPal Webhook] Signature verification error:', err.message);
    return res.status(400).json({ error: 'Webhook verification failed' });
  }

  if (!verified) {
    console.error('[PayPal Webhook] Invalid signature — rejecting event');
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }

  const event = JSON.parse(rawBody.toString());
  console.log(`[PayPal Webhook] event_type=${event.event_type} id=${event.id}`);

  // Only act on PAYMENT.CAPTURE.COMPLETED — acknowledge all other event types
  if (event.event_type !== 'PAYMENT.CAPTURE.COMPLETED') {
    return res.status(200).json({ received: true });
  }

  const resource       = event.resource;
  const captureId      = resource.id;
  const captureStatus  = resource.status;
  const capturedAmount = parseFloat(resource.amount?.value || '0');
  const orderId        = resource.supplementary_data?.related_ids?.order_id;

  if (captureStatus !== 'COMPLETED') {
    console.log(`[PayPal Webhook] Capture ${captureId} status=${captureStatus} — ignoring`);
    return res.status(200).json({ received: true });
  }

  // Find payment record — try by orderId, fall back to captureId
  const payment = orderId
    ? await Payment.findOne({ paypalOrderId: orderId })
    : await Payment.findOne({ paypalCaptureId: captureId });

  if (!payment) {
    // Rare: webhook arrived before our checkout record was saved — acknowledge and ignore
    console.log(`[PayPal Webhook] No payment record for order=${orderId} capture=${captureId}`);
    return res.status(200).json({ received: true });
  }

  if (payment.webhookProcessed) {
    console.log(`[PayPal Webhook] Already processed — skipping (payment=${payment._id})`);
    return res.status(200).json({ received: true });
  }

  // Atomically mark webhook as processed (prevents duplicate handling on retries)
  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, webhookProcessed: false },
    {
      webhookProcessed:    true,
      status:              'completed',
      capturedAmount,
      paypalCaptureId:     captureId,
      paypalCaptureStatus: captureStatus,
    },
    { new: true }
  );

  if (!updated) {
    return res.status(200).json({ received: true }); // concurrent request beat us
  }

  // Enroll user — increments totalStudents only on a fresh enrollment
  const isNew = await enrollAndCount(payment.user, payment.course, capturedAmount);
  console.log(`[PayPal Webhook] user=${payment.user} course=${payment.course} freshEnrollment=${isNew}`);

  res.status(200).json({ received: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create Stripe Checkout session for a course
// @route   POST /api/payments/checkout/stripe/course/:courseId
// ─────────────────────────────────────────────────────────────────────────────
exports.createStripeCheckout = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId).populate('instructor', 'name');
  if (!course) throw new ApiError('Course not found', 404);
  if (!course.isPublished) throw new ApiError('Course is not available', 400);

  // Instructors/admins already have full access to their own course — block self-purchase
  if (course.instructor._id.toString() === req.user._id.toString()) {
    throw new ApiError('You cannot purchase your own course', 400);
  }

  const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
  if (existing) throw new ApiError('You are already enrolled in this course', 400);

  // Free course — enroll directly without payment
  if (course.isFree || !course.price || course.price === 0) {
    await enrollAndCount(req.user._id, course._id);
    return res.json({ success: true, free: true });
  }

  const expectedAmount = course.discountPrice && course.discountPrice < course.price
    ? course.discountPrice : course.price;

  const session = await stripeService.createCheckoutSession({
    course,
    amount: expectedAmount,
    userId: req.user._id,
    clientUrl: process.env.CLIENT_URL,
  });

  // Persist a pending Payment so the return/confirm can resolve courseId without trusting the client
  await Payment.create({
    user:           req.user._id,
    course:         course._id,
    instructor:     course.instructor._id,
    amount:         expectedAmount,
    paymentMethod:  'stripe',
    paymentType:    'one_time',
    stripeSessionId: session.id,
    status:         'pending',
    platformFee:     +(expectedAmount * platformFeeRate).toFixed(2),
    instructorShare: +(expectedAmount - expectedAmount * platformFeeRate).toFixed(2),
  });

  res.json({ success: true, url: session.url, sessionId: session.id });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Confirm Stripe payment after the user returns from Checkout
// @route   POST /api/payments/stripe/confirm
// NOTE: courseId is resolved from our own DB record — never trusted from the client.
// ─────────────────────────────────────────────────────────────────────────────
exports.confirmStripePayment = asyncHandler(async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId) throw new ApiError('sessionId required', 400);

  const payment = await Payment.findOne({ stripeSessionId: sessionId });
  if (!payment) throw new ApiError('Payment record not found for this session', 404);

  // Idempotent: already completed (webhook may have processed it first)
  if (payment.status === 'completed') {
    return res.json({ success: true, message: 'Payment already processed' });
  }
  if (payment.status !== 'pending') throw new ApiError('Payment is in an invalid state', 400);

  // Ownership check
  if (payment.user.toString() !== req.user._id.toString()) {
    throw new ApiError('Unauthorized', 403);
  }

  // Verify the session with Stripe — source of truth, not the client
  const session = await stripeService.retrieveSession(sessionId);
  if (session.payment_status !== 'paid') {
    throw new ApiError('Payment not completed', 400);
  }

  const capturedAmount = (session.amount_total || 0) / 100;
  if (Math.abs(capturedAmount - payment.amount) > 0.01) {
    console.error(`[Stripe Confirm] Amount mismatch! expected=${payment.amount} captured=${capturedAmount}`);
    await Payment.findByIdAndUpdate(payment._id, { status: 'failed', capturedAmount });
    throw new ApiError('Payment amount mismatch — please contact support', 400);
  }

  // Atomically mark completed only if still pending
  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, status: 'pending' },
    {
      status: 'completed',
      capturedAmount,
      stripePaymentIntentId: session.payment_intent,
    },
    { new: true }
  );
  if (!updated) {
    return res.json({ success: true, message: 'Payment already processed' });
  }

  await enrollAndCount(req.user._id, payment.course, capturedAmount);

  (async () => {
    try {
      const course = await Course.findById(payment.course).select('title slug').lean();
      if (course) await emailService.sendPaymentConfirmation(req.user, course, capturedAmount);
    } catch {}
  })();

  res.json({ success: true, message: 'Payment successful — you are now enrolled' });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Stripe webhook — handles checkout.session.completed
// @route   POST /api/payments/stripe/webhook
// NOTE: req.rawBody is set by server.js raw-body middleware BEFORE express.json().
// ─────────────────────────────────────────────────────────────────────────────
exports.stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  let event;
  try {
    event = stripeService.constructWebhookEvent(req.rawBody, signature);
  } catch (err) {
    console.error('[Stripe Webhook] Signature verification failed:', err.message);
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }

  console.log(`[Stripe Webhook] type=${event.type} id=${event.id}`);
  if (event.type !== 'checkout.session.completed') {
    return res.status(200).json({ received: true });
  }

  const session = event.data.object;
  if (session.payment_status !== 'paid') {
    return res.status(200).json({ received: true });
  }

  const payment = await Payment.findOne({ stripeSessionId: session.id });
  if (!payment) {
    console.log(`[Stripe Webhook] No payment record for session=${session.id}`);
    return res.status(200).json({ received: true });
  }
  if (payment.webhookProcessed) {
    return res.status(200).json({ received: true });
  }

  const capturedAmount = (session.amount_total || 0) / 100;

  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, webhookProcessed: false },
    {
      webhookProcessed: true,
      status: 'completed',
      capturedAmount,
      stripePaymentIntentId: session.payment_intent,
    },
    { new: true }
  );
  if (!updated) return res.status(200).json({ received: true });

  const isNew = await enrollAndCount(payment.user, payment.course, capturedAmount);
  console.log(`[Stripe Webhook] user=${payment.user} course=${payment.course} freshEnrollment=${isNew}`);

  res.status(200).json({ received: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get authenticated user's payment history
// @route   GET /api/payments/history
// ─────────────────────────────────────────────────────────────────────────────
exports.getPaymentHistory = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id })
    .populate('course', 'title thumbnail slug price')
    .sort('-createdAt');
  res.json({ success: true, data: payments });
});

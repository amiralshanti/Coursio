const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const SessionType = require('../models/SessionType');
const SessionBooking = require('../models/SessionBooking');

exports.getInstructorSessionTypes = asyncHandler(async (req, res) => {
  const types = await SessionType.find({
    instructor: req.params.instructorId,
    isActive: true,
  }).sort('-createdAt');
  res.json({ success: true, data: types });
});

exports.getMySessionTypes = asyncHandler(async (req, res) => {
  const types = await SessionType.find({ instructor: req.user._id }).sort('-createdAt');
  res.json({ success: true, data: types });
});

exports.createSessionType = asyncHandler(async (req, res) => {
  const { title, description, mode, durationMinutes, price, currency, maxParticipants } = req.body;

  const sessionType = await SessionType.create({
    instructor: req.user._id,
    title,
    description,
    mode,
    durationMinutes,
    price,
    currency,
    maxParticipants,
  });

  res.status(201).json({ success: true, data: sessionType });
});

exports.updateSessionType = asyncHandler(async (req, res) => {
  const sessionType = await SessionType.findById(req.params.id);
  if (!sessionType) throw new ApiError('Session type not found', 404);
  if (sessionType.instructor.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }

  const allowed = ['title', 'description', 'durationMinutes', 'price', 'currency', 'maxParticipants', 'isActive'];
  allowed.forEach(field => {
    if (req.body[field] !== undefined) sessionType[field] = req.body[field];
  });

  await sessionType.save();
  res.json({ success: true, data: sessionType });
});

exports.deleteSessionType = asyncHandler(async (req, res) => {
  const sessionType = await SessionType.findById(req.params.id);
  if (!sessionType) throw new ApiError('Session type not found', 404);
  if (sessionType.instructor.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }

  // Check for existing bookings
  const hasBookings = await SessionBooking.exists({
    sessionType: sessionType._id,
    status: { $in: ['pending_payment', 'confirmed'] },
  });

  if (hasBookings) {
    // Soft delete
    sessionType.isActive = false;
    await sessionType.save();
    res.json({ success: true, message: 'Session type deactivated (has active bookings)' });
  } else {
    await sessionType.deleteOne();
    res.json({ success: true, message: 'Session type deleted' });
  }
});

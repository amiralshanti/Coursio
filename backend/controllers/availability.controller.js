const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Availability = require('../models/Availability');
const AvailabilityException = require('../models/AvailabilityException');
const SessionType = require('../models/SessionType');
const availabilityService = require('../services/availability.service');

exports.getMyAvailability = asyncHandler(async (req, res) => {
  const availability = await Availability.find({ instructor: req.user._id }).sort('dayOfWeek startTime');
  res.json({ success: true, data: availability });
});

exports.setMyAvailability = asyncHandler(async (req, res) => {
  const { schedule } = req.body; // Array of { dayOfWeek, startTime, endTime, timezone }

  if (!Array.isArray(schedule)) throw new ApiError('schedule must be an array', 400);

  // Validate each entry
  for (const s of schedule) {
    if (s.dayOfWeek < 0 || s.dayOfWeek > 6) throw new ApiError('Invalid dayOfWeek', 400);
    if (!s.startTime || !s.endTime) throw new ApiError('startTime and endTime required', 400);
    if (s.startTime >= s.endTime) throw new ApiError('endTime must be after startTime', 400);
  }

  // Replace entire schedule
  await Availability.deleteMany({ instructor: req.user._id });

  const docs = schedule.map(s => ({
    instructor: req.user._id,
    dayOfWeek: s.dayOfWeek,
    startTime: s.startTime,
    endTime: s.endTime,
    timezone: s.timezone || 'UTC',
  }));

  const created = docs.length > 0 ? await Availability.insertMany(docs) : [];
  res.json({ success: true, data: created });
});

exports.getMyExceptions = asyncHandler(async (req, res) => {
  const exceptions = await AvailabilityException.find({ instructor: req.user._id })
    .sort('date');
  res.json({ success: true, data: exceptions });
});

exports.addException = asyncHandler(async (req, res) => {
  const { date, isAvailable, startTime, endTime, reason } = req.body;
  if (!date) throw new ApiError('date is required', 400);

  const exception = await AvailabilityException.create({
    instructor: req.user._id,
    date: new Date(date),
    isAvailable: isAvailable || false,
    startTime,
    endTime,
    reason,
  });

  res.status(201).json({ success: true, data: exception });
});

exports.deleteException = asyncHandler(async (req, res) => {
  const exception = await AvailabilityException.findById(req.params.id);
  if (!exception) throw new ApiError('Exception not found', 404);
  if (exception.instructor.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized', 403);
  }

  await exception.deleteOne();
  res.json({ success: true, message: 'Exception deleted' });
});

exports.getInstructorAvailableSlots = asyncHandler(async (req, res) => {
  const { instructorId, date, sessionTypeId } = req.query;
  if (!instructorId || !date || !sessionTypeId) {
    throw new ApiError('instructorId, date, and sessionTypeId are required', 400);
  }

  const sessionType = await SessionType.findById(sessionTypeId);
  if (!sessionType) throw new ApiError('Session type not found', 404);

  const slots = await availabilityService.getAvailableSlots(
    instructorId,
    new Date(date),
    sessionType
  );

  res.json({ success: true, data: slots });
});

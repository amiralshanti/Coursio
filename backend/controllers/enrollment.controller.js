const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const certificateService = require('../services/certificate.service');
const emailService = require('../services/email.service');

exports.enroll = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError('Course not found', 404);
  if (!course.isPublished) throw new ApiError('Course not available', 400);

  if (course.instructor.toString() === req.user._id.toString()) {
    throw new ApiError('You cannot enroll in your own course', 400);
  }

  const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
  if (existing) throw new ApiError('Already enrolled', 400);

  if (!course.isFree && course.price > 0) throw new ApiError('Purchase required', 402);

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: course._id,
    enrollmentType: 'free'
  });

  await Course.findByIdAndUpdate(course._id, { $inc: { totalStudents: 1 } });
  try { await emailService.sendEnrollmentConfirmation(req.user, course); } catch (e) {}

  res.status(201).json({ success: true, data: enrollment });
});

exports.getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({
      path: 'course',
      select: 'title thumbnail slug totalLessons totalDuration instructor averageRating',
      populate: { path: 'instructor', select: 'name' }
    })
    .sort('-enrolledAt');

  res.json({ success: true, data: enrollments });
});

exports.getEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: req.params.courseId
  }); // completedLessons kept as IDs — frontend only needs them for .includes() checks

  if (!enrollment) throw new ApiError('Not enrolled', 404);
  res.json({ success: true, data: enrollment });
});

exports.updateProgress = asyncHandler(async (req, res) => {
  const { lessonId } = req.body;
  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: req.params.courseId
  });

  if (!enrollment) throw new ApiError('Not enrolled', 404);

  const lesson = await Lesson.findById(lessonId);
  if (!lesson) throw new ApiError('Lesson not found', 404);

  if (!enrollment.progress.completedLessons.includes(lessonId)) {
    enrollment.progress.completedLessons.push(lessonId);
  }

  enrollment.progress.lastLesson = lessonId;
  enrollment.progress.lastAccessedAt = new Date();

  const course = await Course.findById(req.params.courseId);
  enrollment.progress.percentage = Math.round(
    (enrollment.progress.completedLessons.length / course.totalLessons) * 100
  );

  await enrollment.save();
  res.json({ success: true, data: enrollment });
});

exports.markComplete = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: req.params.courseId
  });

  if (!enrollment) throw new ApiError('Not enrolled', 404);

  // Idempotent: if already completed and the certificate is issued, just return it
  if (enrollment.isCompleted && enrollment.certificateIssued) {
    await enrollment.populate('certificate');
    return res.json({ success: true, data: enrollment, certificate: enrollment.certificate });
  }

  // Mark completion (first time only)
  if (!enrollment.isCompleted) {
    enrollment.isCompleted = true;
    enrollment.completedAt = new Date();
    enrollment.progress.percentage = 100;
    await enrollment.save();
  }

  const course = await Course.findById(req.params.courseId).populate('instructor');

  // Generate the certificate if the course offers one and it hasn't been issued yet.
  // A storage/PDF failure must NOT block completion — it can be retried on a later call.
  let certificate = null;
  if (course.hasCertificate && !enrollment.certificateIssued) {
    try {
      certificate = await certificateService.generateCertificate(
        enrollment, req.user, course, course.instructor
      );
      enrollment.certificateIssued = true;
      enrollment.certificate = certificate._id;
      await enrollment.save();
      try { await emailService.sendCertificate(req.user, certificate); } catch (e) {}
    } catch (err) {
      console.error('Certificate generation failed:', err.message);
    }
  }

  res.json({ success: true, data: enrollment, certificate });
});

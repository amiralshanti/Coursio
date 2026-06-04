const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const storageService = require('../services/cloudflare.service');
const emailService = require('../services/email.service');

exports.getCourseLessons = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError('Course not found', 404);

  // Full access: enrolled students, course instructor, or admin
  const isEnrolled = await Enrollment.findOne({ student: req.user._id, course: course._id });
  const isOwnerOrAdmin =
    course.instructor.toString() === req.user._id.toString() || req.user.role === 'admin';
  const hasFullAccess = !!(isEnrolled || isOwnerOrAdmin);

  let lessonFilter;
  if (hasFullAccess) {
    // Enrolled students / instructor / admin see ALL published lessons
    lessonFilter = { course: course._id, isPublished: true };
  } else {
    // Public view: only show video lessons that are fully ready
    lessonFilter = {
      course: course._id,
      isPublished: true,
      $or: [
        { type: { $ne: 'video' } },
        { videoStatus: 'ready', videoUrl: { $exists: true, $ne: '' } }
      ]
    };
  }

  const lessons = await Lesson.find(lessonFilter)
    .sort('order')
    .select(hasFullAccess ? '' : '-videoUrl -content')
    .lean();

  // Replace stored public URLs with short-lived signed URLs for authorized viewers
  if (hasFullAccess) {
    await Promise.all(lessons.map(async (l) => {
      if (l.videoUrl) l.videoUrl = await storageService.signUrl(l.videoUrl);
    }));
  }

  res.json({ success: true, data: lessons });
});

exports.getLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id).populate('course', 'title slug instructor');
  if (!lesson) throw new ApiError('Lesson not found', 404);

  if (!lesson.isFreePreview) {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: lesson.course._id
    });
    if (!enrollment) throw new ApiError('Not enrolled in this course', 403);
  }

  const data = lesson.toObject();
  if (data.videoUrl) data.videoUrl = await storageService.signUrl(data.videoUrl);
  res.json({ success: true, data });
});

exports.createLesson = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError('Course not found', 404);

  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError('Not authorized', 403);
  }

  const lessonData = {
    course: course._id,
    title: req.body.title,
    section: req.body.section || 'Section 1',
    order: req.body.order,
    type: req.body.type || 'video',
    content: req.body.content,
    isFreePreview: req.body.isFreePreview === true || req.body.isFreePreview === 'true',
    isPublished: req.body.isPublished === true || req.body.isPublished === 'true',
  };

  if (req.file) {
    const isVideo = req.file.mimetype.startsWith('video/');
    const result = await storageService.uploadFile(req.file, {
      folder: isVideo ? 'coursio/videos' : 'coursio/resources',
      resource_type: isVideo ? 'video' : 'auto'
    });
    lessonData.videoUrl = result.secure_url;
    lessonData.videoDuration = result.duration || 0;
    lessonData.videoProvider = 'r2';
    if (isVideo) lessonData.videoStatus = 'ready';
  }

  const lesson = await Lesson.create(lessonData);
  // Course.totalLessons and totalDuration are updated by the Lesson post-save hook (aggregate-based SET)

  // Notify enrolled students about the new lesson (fire-and-forget)
  if (lessonData.isPublished) {
    (async () => {
      try {
        const enrollments = await Enrollment.find({ course: course._id }).select('student').lean();
        const studentIds = enrollments.map(e => e.student);
        if (!studentIds.length) return;
        const students = await User.find({ _id: { $in: studentIds }, isActive: true }).select('_id name email').lean();
        for (const student of students) {
          try { await emailService.sendNewLessonNotification(student, course, lesson); } catch {}
        }
      } catch {}
    })();
  }

  res.status(201).json({ success: true, data: lesson });
});

exports.updateLesson = asyncHandler(async (req, res) => {
  let lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw new ApiError('Lesson not found', 404);

  const course = await Course.findById(lesson.course);
  if (!course) throw new ApiError('Course not found', 404);
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError('Not authorized', 403);
  }

  const allowedFields = [
    'title', 'section', 'order', 'type', 'content',
    'isFreePreview', 'isPublished', 'videoUrl', 'videoStatus', 'videoDuration'
  ];

  const updates = {};
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.file) {
    const isVideo = req.file.mimetype.startsWith('video/');
    const result = await storageService.uploadFile(req.file, {
      folder: isVideo ? 'coursio/videos' : 'coursio/resources',
      resource_type: isVideo ? 'video' : 'auto'
    });
    updates.videoUrl = result.secure_url;
    updates.videoDuration = result.duration || 0;
    if (isVideo) updates.videoStatus = 'ready';
  }

  lesson = await Lesson.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: lesson });
});

exports.deleteLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw new ApiError('Lesson not found', 404);

  const course = await Course.findById(lesson.course);
  if (!course) throw new ApiError('Course not found', 404);
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError('Not authorized', 403);
  }

  await lesson.deleteOne();
  // Recalculate course stats after deletion (no post-delete hook on Lesson)
  const stats = await Lesson.aggregate([
    { $match: { course: lesson.course } },
    { $group: { _id: '$course', totalLessons: { $sum: 1 }, totalDuration: { $sum: '$videoDuration' } } }
  ]);
  await Course.findByIdAndUpdate(lesson.course, stats.length > 0
    ? { totalLessons: stats[0].totalLessons, totalDuration: stats[0].totalDuration }
    : { totalLessons: 0, totalDuration: 0 }
  );

  res.json({ success: true, message: 'Lesson deleted' });
});

exports.reorderLessons = asyncHandler(async (req, res) => {
  const { lessons } = req.body;
  await Promise.all(lessons.map(({ id, order }) =>
    Lesson.findByIdAndUpdate(id, { order })
  ));
  res.json({ success: true, message: 'Lessons reordered' });
});

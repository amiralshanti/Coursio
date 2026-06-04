const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const storage = require('../services/cloudflare.service');
const mongoose = require('mongoose');

// ============================================
// DASHBOARD & ANALYTICS
// ============================================

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const instructorId = req.user._id;
  // .lean() returns plain objects — faster for read-only operations
  const courses = await Course.find({ instructor: instructorId })
    .select('_id title slug thumbnail price discountPrice isFree isPublished averageRating totalReviews totalLessons createdAt')
    .lean();
  const courseIds = courses.map(c => c._id);

  const totalStudents = await Enrollment.countDocuments({ course: { $in: courseIds } });

  const revenueStats = await Payment.aggregate([
    { $match: { instructor: instructorId, status: 'completed' } },
    { $group: {
      _id: null,
      totalRevenue: { $sum: '$amount' },
      totalEarnings: { $sum: '$instructorShare' },
      totalSales: { $sum: 1 }
    }}
  ]);
  const revenue = revenueStats[0] || { totalRevenue: 0, totalEarnings: 0, totalSales: 0 };

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentRevenue = await Payment.aggregate([
    { $match: { instructor: instructorId, status: 'completed', createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: null, total: { $sum: '$instructorShare' }, count: { $sum: 1 } } }
  ]);

  const dailyRevenue = await Payment.aggregate([
    { $match: { instructor: instructorId, status: 'completed', createdAt: { $gte: thirtyDaysAgo } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
      revenue: { $sum: '$instructorShare' },
      sales: { $sum: 1 }
    }},
    { $sort: { _id: 1 } }
  ]);

  const avgRating = courses.length > 0
    ? courses.reduce((sum, c) => sum + c.averageRating, 0) / courses.length : 0;

  // Bulk aggregations instead of N+1 queries (one query per course → two total queries)
  const [enrollmentByCourse, revenueByCourse] = await Promise.all([
    Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } }
    ]),
    Payment.aggregate([
      { $match: { course: { $in: courseIds }, status: 'completed' } },
      { $group: { _id: '$course', total: { $sum: '$instructorShare' }, count: { $sum: 1 } } }
    ])
  ]);

  const enrollMap = Object.fromEntries(enrollmentByCourse.map(e => [e._id.toString(), e.count]));
  const revenueMap = Object.fromEntries(revenueByCourse.map(r => [r._id.toString(), r]));

  const courseStats = courses.map(course => {
    const id = course._id.toString();
    return {
      _id: course._id,
      title: course.title,
      slug: course.slug,
      thumbnail: course.thumbnail,
      price: course.price,
      discountPrice: course.discountPrice,
      isFree: course.isFree,
      isPublished: course.isPublished,
      students: enrollMap[id] || 0,
      revenue: revenueMap[id]?.total || 0,
      sales: revenueMap[id]?.count || 0,
      rating: course.averageRating,
      totalReviews: course.totalReviews,
      totalLessons: course.totalLessons,
      createdAt: course.createdAt
    };
  });

  const recentSales = await Payment.find({ instructor: instructorId, status: 'completed' })
    .populate('user', 'name avatar')
    .populate('course', 'title thumbnail')
    .sort('-createdAt')
    .limit(10);

  res.json({
    success: true,
    data: {
      overview: {
        totalCourses: courses.length,
        publishedCourses: courses.filter(c => c.isPublished).length,
        draftCourses: courses.filter(c => !c.isPublished).length,
        totalStudents,
        totalRevenue: revenue.totalRevenue,
        totalEarnings: revenue.totalEarnings,
        totalSales: revenue.totalSales,
        averageRating: Math.round(avgRating * 10) / 10,
        recentEarnings: recentRevenue[0]?.total || 0,
        recentSales: recentRevenue[0]?.count || 0,
      },
      dailyRevenue,
      courseStats,
      recentSales
    }
  });
});

exports.getCourseAnalytics = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.courseId, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);

  const enrollmentsByDay = await Enrollment.aggregate([
    { $match: { course: course._id } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$enrolledAt' } },
      count: { $sum: 1 }
    }},
    { $sort: { _id: 1 } }
  ]);

  const revenueByDay = await Payment.aggregate([
    { $match: { course: course._id, status: 'completed' } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
      revenue: { $sum: '$instructorShare' },
      sales: { $sum: 1 }
    }},
    { $sort: { _id: 1 } }
  ]);

  const totalEnrolled = await Enrollment.countDocuments({ course: course._id });
  const totalCompleted = await Enrollment.countDocuments({ course: course._id, isCompleted: true });

  const reviews = await Review.find({ course: course._id })
    .populate('student', 'name avatar')
    .sort('-createdAt').limit(10);

  const students = await Enrollment.find({ course: course._id })
    .populate('student', 'name email avatar')
    .sort('-enrolledAt').limit(50);

  res.json({
    success: true,
    data: {
      course: {
        title: course.title,
        price: course.price,
        totalStudents: totalEnrolled,
        completionRate: totalEnrolled > 0 ? Math.round((totalCompleted / totalEnrolled) * 100) : 0,
        rating: course.averageRating,
        totalReviews: course.totalReviews,
      },
      enrollmentsByDay,
      revenueByDay,
      reviews,
      students: students.map(e => ({
        name: e.student?.name,
        email: e.student?.email,
        avatar: e.student?.avatar,
        enrolledAt: e.enrolledAt || e.createdAt,
        progress: e.progress?.percentage || 0,
        isCompleted: e.isCompleted || false
      }))
    }
  });
});

exports.getRevenueAnalytics = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.range) || 30;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const dailyRevenue = await Payment.aggregate([
    { $match: { instructor: req.user._id, status: 'completed', createdAt: { $gte: startDate } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
      revenue: { $sum: '$instructorShare' },
      sales: { $sum: 1 }
    }},
    { $sort: { _id: 1 } }
  ]);

  const byCourse = await Payment.aggregate([
    { $match: { instructor: req.user._id, status: 'completed', createdAt: { $gte: startDate } } },
    { $group: { _id: '$course', revenue: { $sum: '$instructorShare' }, sales: { $sum: 1 } } },
    { $sort: { revenue: -1 } }
  ]);

  // Bulk lookup instead of N+1 Course.findById() per revenue row
  const revenueIds = byCourse.map(item => item._id).filter(Boolean);
  const courseDocs = await Course.find({ _id: { $in: revenueIds } }, 'title thumbnail').lean();
  const courseDocMap = Object.fromEntries(courseDocs.map(c => [c._id.toString(), c]));
  const populatedByCourse = byCourse.map(item => ({
    ...item,
    courseTitle: courseDocMap[item._id?.toString()]?.title,
    thumbnail: courseDocMap[item._id?.toString()]?.thumbnail,
  }));

  const byMethod = await Payment.aggregate([
    { $match: { instructor: req.user._id, status: 'completed', createdAt: { $gte: startDate } } },
    { $group: { _id: '$paymentMethod', revenue: { $sum: '$instructorShare' }, count: { $sum: 1 } } }
  ]);

  res.json({ success: true, data: { dailyRevenue, byCourse: populatedByCourse, byMethod } });
});

exports.getStudentsList = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const courses = await Course.find({ instructor: req.user._id }, '_id').lean();
  const courseIds = courses.map(c => c._id);

  const [total, enrollments] = await Promise.all([
    Enrollment.countDocuments({ course: { $in: courseIds } }),
    Enrollment.find({ course: { $in: courseIds } })
      .select('student course enrolledAt progress isCompleted enrollmentType')
      .populate('student', 'name email avatar')
      .populate('course', 'title')
      .sort('-enrolledAt')
      .skip(skip)
      .limit(limit)
      .lean()
  ]);

  res.json({
    success: true,
    data: enrollments,
    pagination: { total, page, pages: Math.ceil(total / limit), limit }
  });
});

// ============================================
// COURSE CRUD
// ============================================

exports.getMyCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id })
    .select('-description -whatYouWillLearn -requirements -targetAudience -sections -tags')
    .sort('-createdAt')
    .lean();
  res.json({ success: true, data: courses });
});

exports.getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id })
    .populate('category', 'name');
  if (!course) throw new ApiError('Course not found', 404);
  const lessons = await Lesson.find({ course: course._id }).sort('order');
  res.json({ success: true, data: { course, lessons } });
});

exports.createCourse = asyncHandler(async (req, res) => {
  const { title, description, shortDescription, price, isFree, level, language, category } = req.body;

  if (!title?.trim()) throw new ApiError('Course title is required', 400);
  if (!description?.trim()) throw new ApiError('Course description is required', 400);

  // FormData sends booleans as strings — normalise before use
  const isFreeVal = isFree === true || isFree === 'true' || Number(price) === 0;

  const courseData = {
    instructor: req.user._id,
    title: title.trim(),
    description: description.trim(),
    shortDescription: shortDescription?.trim() || '',
    price: isFreeVal ? 0 : Number(price) || 0,
    isFree: isFreeVal,
    level: level || 'all',
    language: language || 'English',
  };

  if (category && mongoose.Types.ObjectId.isValid(category)) {
    courseData.category = category;
  }

  // Upload thumbnail to R2 (or local fallback) if provided at creation time
  if (req.file) {
    const result = await storage.uploadFile(req.file, { folder: 'coursio/thumbnails' });
    courseData.thumbnail = result.secure_url;
    courseData.thumbnailPublicId = result.public_id;
  }

  const course = await Course.create(courseData);
  res.status(201).json({ success: true, data: course });
});

exports.updateCourse = asyncHandler(async (req, res) => {
  let course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);

  const allowedFields = [
    'title', 'description', 'shortDescription', 'category',
    'price', 'discountPrice', 'isFree', 'currency',
    'level', 'language', 'tags', 'requirements',
    'whatYouWillLearn', 'targetAudience', 'sections', 'hasCertificate',
    'promoVideoUrl', 'promoVideoStatus'
  ];
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) course[field] = req.body[field];
  });
  await course.save();
  res.json({ success: true, data: course });
});

exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);

  const lessons = await Lesson.find({ course: course._id }, 'videoPublicId').lean();
  // Delete all lesson videos and thumbnail in parallel instead of sequentially
  await Promise.all([
    ...lessons
      .filter(l => l.videoPublicId)
      .map(l => storage.deleteFile(l.videoPublicId).catch(() => {})),
    course.thumbnailPublicId
      ? storage.deleteFile(course.thumbnailPublicId).catch(() => {})
      : Promise.resolve()
  ]);
  await Lesson.deleteMany({ course: course._id });
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted' });
});

exports.publishCourse = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);
  if (!course.title || !course.description) throw new ApiError('Title and description required', 400);
  // Auto-treat as free if no price set — don't block instructor unnecessarily
  if (!course.price || course.price <= 0) course.isFree = true;

  const lessonCount = await Lesson.countDocuments({ course: course._id });
  if (lessonCount === 0) {
    throw new ApiError('Add at least one lesson before submitting the course', 400);
  }

  if (req.user.role === 'admin') {
    // Admins publish instantly
    await Lesson.updateMany({ course: course._id }, { isPublished: true });
    course.isPublished = true;
    course.publishedAt = course.publishedAt || new Date();
    course.reviewStatus = 'approved';
    course.reviewedAt = new Date();
  } else {
    // Instructors submit for admin review — course stays unpublished until approved
    course.reviewStatus = 'pending';
    course.submittedAt = new Date();
  }
  await course.save();
  res.json({ success: true, data: course });
});

exports.unpublishCourse = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);
  course.isPublished = false;
  await course.save();
  res.json({ success: true, data: course });
});

exports.uploadThumbnail = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);
  if (!req.file) throw new ApiError('Please upload an image', 400);

  if (course.thumbnailPublicId) {
    try { await storage.deleteFile(course.thumbnailPublicId); } catch(e) {}
  }
  const result = await storage.uploadFile(req.file, { folder: 'coursio/thumbnails' });
  course.thumbnail = result.secure_url;
  course.thumbnailPublicId = result.public_id;
  await course.save();
  res.json({ success: true, data: { url: result.secure_url } });
});

// ============================================
// LESSON MANAGEMENT
// ============================================

exports.addLesson = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.courseId, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);
  const lessonCount = await Lesson.countDocuments({ course: course._id });
  const lesson = await Lesson.create({
    ...req.body,
    course: course._id,
    order: req.body.order || lessonCount + 1
  });
  res.status(201).json({ success: true, data: lesson });
});

exports.updateLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.lessonId);
  if (!lesson) throw new ApiError('Lesson not found', 404);
  const course = await Course.findOne({ _id: lesson.course, instructor: req.user._id });
  if (!course) throw new ApiError('Not authorized', 403);
  const allowedFields = ['title', 'section', 'order', 'type', 'content', 'isFreePreview', 'isPublished', 'videoUrl', 'videoStatus'];
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) lesson[field] = req.body[field];
  });
  await lesson.save();
  res.json({ success: true, data: lesson });
});

exports.deleteLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.lessonId);
  if (!lesson) throw new ApiError('Lesson not found', 404);
  const course = await Course.findOne({ _id: lesson.course, instructor: req.user._id });
  if (!course) throw new ApiError('Not authorized', 403);
  if (lesson.videoPublicId) {
    try { await storage.deleteFile(lesson.videoPublicId); } catch(e) {}
  }
  await lesson.deleteOne();
  // Recalculate course stats after deletion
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
  const course = await Course.findOne({ _id: req.params.courseId, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);
  await Promise.all(lessons.map(({ id, order }) => Lesson.findByIdAndUpdate(id, { order })));
  res.json({ success: true, message: 'Lessons reordered' });
});

exports.uploadVideo = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.lessonId);
  if (!lesson) throw new ApiError('Lesson not found', 404);
  const course = await Course.findOne({ _id: lesson.course, instructor: req.user._id });
  if (!course) throw new ApiError('Not authorized', 403);
  if (!req.file) throw new ApiError('Please upload a video file', 400);

  if (lesson.videoPublicId) {
    try { await storage.deleteFile(lesson.videoPublicId); } catch(e) {}
  }

  const result = await storage.uploadFile(req.file, {
    folder: 'coursio/videos',
    resource_type: 'video'
  });

  lesson.videoUrl = result.secure_url;
  lesson.videoPublicId = result.public_id;
  lesson.videoStatus = 'ready';
  lesson.videoDuration = Math.round(result.duration || 0);
  lesson.videoSize = result.bytes || 0;
  lesson.videoOriginalName = req.file.originalname;
  await lesson.save();

  res.json({
    success: true,
    data: { url: result.secure_url, duration: lesson.videoDuration, size: lesson.videoSize }
  });
});

exports.uploadPromoVideo = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new ApiError('Course not found', 404);
  if (!req.file) throw new ApiError('Please upload a video file', 400);

  // Upload new video first — only replace/delete old one after success
  const result = await storage.uploadFile(req.file, {
    folder: 'coursio/promo-videos',
    resource_type: 'video'
  });

  // Delete old video now that the new one is confirmed uploaded
  if (course.promoVideoPublicId) {
    try { await storage.deleteFile(course.promoVideoPublicId); } catch(e) {}
  }

  course.promoVideoUrl = result.secure_url;
  course.promoVideoPublicId = result.public_id;
  course.promoVideoStatus = 'ready';
  await course.save();

  res.json({ success: true, data: { url: result.secure_url } });
});

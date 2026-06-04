const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const storageService = require('../services/cloudflare.service');

exports.getCourses = asyncHandler(async (req, res) => {
  const { category, level, minPrice, maxPrice, rating, sort, page = 1, limit = 12 } = req.query;

  const filter = { isPublished: true };
  if (category) filter.category = category;
  if (level) filter.level = level;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (rating) filter.averageRating = { $gte: Number(rating) };

  const sortOptions = {
    newest: '-createdAt',
    oldest: 'createdAt',
    popular: '-totalStudents',
    rating: '-averageRating',
    'price-low': 'price',
    'price-high': '-price'
  };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Course.countDocuments(filter);
  const courses = await Course.find(filter)
    .populate('instructor', 'name avatar')
    .populate('category', 'name slug')
    .sort(sortOptions[sort] || '-createdAt')
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    data: courses,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug, isPublished: true })
    .populate('instructor', 'name avatar bio totalStudents expertise socialLinks')
    .populate('category', 'name slug')
    .populate({
      path: 'lessons',
      select: 'title section order type videoDuration videoStatus isFreePreview isPublished videoUrl',
      match: {
        isPublished: true,
        $or: [
          { type: { $ne: 'video' } },
          { videoStatus: 'ready', videoUrl: { $exists: true, $ne: '' } }
        ]
      },
      options: { sort: { order: 1 } }
    });

  if (!course) throw new ApiError('Course not found', 404);

  // Build a public-safe response:
  // – Never expose lesson titles/videoUrls to the public API
  // – Only send aggregated curriculum stats (section names + counts)
  const courseObj = course.toObject();

  // Compute section summary from lessons before stripping them
  const sectionMap = {};
  (courseObj.lessons || []).forEach(l => {
    if (!sectionMap[l.section]) sectionMap[l.section] = { name: l.section, lectureCount: 0, duration: 0 };
    sectionMap[l.section].lectureCount += 1;
    sectionMap[l.section].duration += l.videoDuration || 0;
  });
  courseObj.sectionSummary = Object.values(sectionMap);

  // Remove individual lesson details — enrolled users fetch via /lessons/:courseId
  delete courseObj.lessons;

  res.json({ success: true, data: courseObj });
});

exports.createCourse = asyncHandler(async (req, res) => {
  req.body.instructor = req.user._id;

  if (req.file) {
    const result = await storageService.uploadFile(req.file, { folder: 'coursio/thumbnails' });
    req.body.thumbnail = result.secure_url;
  }

  if (!req.body.thumbnail) throw new ApiError('Course thumbnail is required', 400);

  const course = await Course.create(req.body);
  res.status(201).json({ success: true, data: course });
});

exports.updateCourse = asyncHandler(async (req, res) => {
  let course = await Course.findById(req.params.id);
  if (!course) throw new ApiError('Course not found', 404);

  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError('Not authorized to update this course', 403);
  }

  const allowedFields = [
    'title', 'description', 'shortDescription', 'category',
    'price', 'discountPrice', 'isFree', 'currency',
    'level', 'language', 'tags', 'requirements',
    'whatYouWillLearn', 'targetAudience', 'sections', 'hasCertificate',
    'promoVideoUrl', 'promoVideoStatus'
  ];

  const updates = {};
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.file) {
    const result = await storageService.uploadFile(req.file, { folder: 'coursio/thumbnails' });
    updates.thumbnail = result.secure_url;
  }

  course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: course });
});

exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError('Course not found', 404);

  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError('Not authorized to delete this course', 403);
  }

  await Lesson.deleteMany({ course: course._id });
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted' });
});

exports.getInstructorCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id })
    .populate('category', 'name')
    .sort('-createdAt');
  res.json({ success: true, data: courses });
});

exports.searchCourses = asyncHandler(async (req, res) => {
  const { q, page = 1, limit = 12 } = req.query;
  if (!q) throw new ApiError('Search query required', 400);

  const skip = (Number(page) - 1) * Number(limit);
  const filter = { $text: { $search: q }, isPublished: true };
  const total = await Course.countDocuments(filter);
  const courses = await Course.find(filter, { score: { $meta: 'textScore' } })
    .populate('instructor', 'name avatar')
    .populate('category', 'name slug')
    .sort({ score: { $meta: 'textScore' } })
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, data: courses, total });
});

exports.getFeaturedCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ isPublished: true })
    .populate('instructor', 'name avatar')
    .populate('category', 'name slug')
    .sort('-totalStudents -averageRating')
    .limit(8);
  res.json({ success: true, data: courses });
});

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const Course = require('../models/Course');
const Payment = require('../models/Payment');
const Enrollment = require('../models/Enrollment');
const Lesson = require('../models/Lesson');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  // Optional date-range filter (e.g. ?days=30) applied to revenue figures
  const days = Number(req.query.days) || 0;
  const revenueMatch = { status: 'completed' };
  if (days > 0) {
    revenueMatch.createdAt = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
  }

  const [totalUsers, totalInstructors, totalCourses, totalEnrollments, revenueAgg, recentUsers, recentPayments] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'instructor' }),
    Course.countDocuments({ isPublished: true }),
    Enrollment.countDocuments(),
    // Gross revenue, Coursio's profit (platform fee) and instructor payouts in one pass
    Payment.aggregate([
      { $match: revenueMatch },
      { $group: {
        _id: null,
        total: { $sum: '$amount' },
        platformProfit: { $sum: '$platformFee' },
        instructorPayouts: { $sum: '$instructorShare' }
      } }
    ]),
    User.find().sort('-createdAt').limit(5).select('name email role createdAt'),
    Payment.find({ status: 'completed' }).sort('-createdAt').limit(10)
      .populate('user', 'name email')
      .populate('course', 'title')
  ]);
  const rev = revenueAgg[0] || { total: 0, platformProfit: 0, instructorPayouts: 0 };

  // Courses awaiting approval (unpublished) — for inline approve on the dashboard
  const pendingCourses = await Course.find({ isPublished: false })
    .select('title thumbnail price createdAt instructor')
    .populate('instructor', 'name')
    .sort('-createdAt')
    .limit(10);

  const monthlyRevenue = await Payment.aggregate([
    { $match: { status: 'completed', createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalInstructors,
        totalCourses,
        totalEnrollments,
        totalRevenue: rev.total,
        platformProfit: rev.platformProfit,      // Coursio's earnings (the 3% cut)
        instructorPayouts: rev.instructorPayouts // total owed/paid to instructors
      },
      pendingCourses,
      recentUsers,
      recentPayments,
      monthlyRevenue
    }
  });
});

exports.approveCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError('Course not found', 404);

  course.isPublished = true;
  course.publishedAt = course.publishedAt || new Date();
  course.reviewStatus = 'approved';
  course.reviewedAt = new Date();
  course.rejectionReason = '';
  await course.save();

  // Publish all of the course's lessons so students can access them
  await Lesson.updateMany({ course: course._id }, { isPublished: true });

  res.json({ success: true, data: course });
});

// @desc   Reject a submitted course (keeps it unpublished, with a reason)
// @route  PUT /api/admin/courses/:id/reject
exports.rejectCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError('Course not found', 404);
  course.isPublished = false;
  course.reviewStatus = 'rejected';
  course.reviewedAt = new Date();
  course.rejectionReason = req.body.reason || '';
  await course.save();
  res.json({ success: true, data: course });
});

// @desc   Get a single course + all its lessons for admin review (any status)
// @route  GET /api/admin/courses/:id/review
exports.getCourseForReview = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('instructor', 'name email avatar')
    .populate('category', 'name');
  if (!course) throw new ApiError('Course not found', 404);
  const lessons = await Lesson.find({ course: course._id }).sort('order');
  res.json({ success: true, data: { course, lessons } });
});

// @desc   List instructor applications (default: pending)
// @route  GET /api/admin/instructor-applications
exports.getInstructorApplications = asyncHandler(async (req, res) => {
  const status = req.query.status || 'pending';
  const applicants = await User.find({ 'instructorApplication.status': status })
    .select('name email avatar createdAt instructorApplication')
    .sort('-instructorApplication.appliedAt');
  res.json({ success: true, data: applicants });
});

// @desc   Approve or reject an instructor application
// @route  PUT /api/admin/instructor-applications/:userId
exports.reviewInstructorApplication = asyncHandler(async (req, res) => {
  const { action, note } = req.body; // 'approve' | 'reject'
  const user = await User.findById(req.params.userId);
  if (!user) throw new ApiError('User not found', 404);
  if (user.instructorApplication?.status !== 'pending') {
    throw new ApiError('No pending application for this user', 400);
  }

  if (action === 'approve') {
    user.role = 'instructor';
    user.isVerified = true;
    user.instructorApplication.status = 'approved';
  } else if (action === 'reject') {
    user.instructorApplication.status = 'rejected';
    user.instructorApplication.reviewNote = note || '';
  } else {
    throw new ApiError('Invalid action', 400);
  }
  user.instructorApplication.reviewedAt = new Date();
  await user.save();
  res.json({ success: true, data: { _id: user._id, role: user.role, instructorApplication: user.instructorApplication } });
});

exports.getRevenue = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ status: 'completed' })
    .populate('user', 'name email')
    .populate('course', 'title')
    .sort('-createdAt');
  res.json({ success: true, data: payments });
});

// Per-instructor earnings breakdown: gross sales, their share (97%), Coursio's cut (3%)
exports.getInstructorEarnings = asyncHandler(async (req, res) => {
  const rows = await Payment.aggregate([
    { $match: { status: 'completed' } },
    { $group: {
      _id: '$instructor',
      sales: { $sum: 1 },
      gross: { $sum: '$amount' },
      earnings: { $sum: '$instructorShare' },   // money the instructor keeps
      platformFee: { $sum: '$platformFee' },     // Coursio's cut from this instructor
      pendingPayout: {
        $sum: { $cond: [{ $eq: ['$payoutStatus', 'pending'] }, '$instructorShare', 0] }
      }
    } },
    { $sort: { earnings: -1 } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'instructor' } },
    { $unwind: '$instructor' },
    { $project: {
      _id: 1, sales: 1, gross: 1, earnings: 1, platformFee: 1, pendingPayout: 1,
      name: '$instructor.name', email: '$instructor.email', avatar: '$instructor.avatar'
    } }
  ]);
  res.json({ success: true, data: rows });
});

exports.adminGetUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  let filter = {};
  if (search) {
    // Escape regex special chars to prevent ReDoS
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter = {
      $or: [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } }
      ]
    };
  }
  const total = await User.countDocuments(filter);
  const users = await User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit));
  res.json({ success: true, data: users, total });
});

exports.adminUpdateUser = asyncHandler(async (req, res) => {
  const { role, isActive, isVerified } = req.body;
  const updates = {};
  if (role) updates.role = role;
  if (isActive !== undefined) updates.isActive = isActive;
  if (isVerified !== undefined) updates.isVerified = isVerified;
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) throw new ApiError('User not found', 404);
  res.json({ success: true, data: user });
});

exports.adminGetPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const total = await Payment.countDocuments();
  const payments = await Payment.find()
    .populate('user', 'name email')
    .populate('course', 'title')
    .sort('-createdAt').skip(skip).limit(Number(limit));
  res.json({ success: true, data: payments, total });
});

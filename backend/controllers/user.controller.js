const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const Course = require('../models/Course');
const storageService = require('../services/cloudflare.service');

exports.getUsers = asyncHandler(async (req, res) => {
  const { role, page = 1, limit = 20 } = req.query;
  const filter = role ? { role } : {};
  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(filter);
  const users = await User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit));
  res.json({ success: true, data: users, total });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError('User not found', 404);
  res.json({ success: true, data: user });
});

exports.getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name avatar headline bio role expertise socialLinks createdAt');
  if (!user) throw new ApiError('User not found', 404);

  // Their published courses + aggregate teaching stats
  const courses = await Course.find({ instructor: user._id, isPublished: true })
    .select('title slug thumbnail price discountPrice averageRating totalReviews totalStudents level category')
    .populate('category', 'name')
    .sort('-totalStudents')
    .limit(24);

  const totalStudents = courses.reduce((s, c) => s + (c.totalStudents || 0), 0);
  const totalReviews = courses.reduce((s, c) => s + (c.totalReviews || 0), 0);
  const rated = courses.filter(c => c.averageRating > 0);
  const averageRating = rated.length
    ? +(rated.reduce((s, c) => s + c.averageRating, 0) / rated.length).toFixed(2)
    : 0;

  res.json({
    success: true,
    data: {
      ...user.toObject(),
      courses,
      stats: { totalCourses: courses.length, totalStudents, totalReviews, averageRating }
    }
  });
});

// @desc    Public list of instructors (directory)
// @route   GET /api/users/instructors
exports.getInstructors = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'instructor', isActive: true };
  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { headline: { $regex: escaped, $options: 'i' } },
      { expertise: { $regex: escaped, $options: 'i' } }
    ];
  }

  const instructors = await User.find(filter)
    .select('name avatar headline bio expertise isVerified createdAt')
    .lean();

  // Attach course count + student totals per instructor
  const ids = instructors.map(i => i._id);
  const agg = await Course.aggregate([
    { $match: { instructor: { $in: ids }, isPublished: true } },
    { $group: {
      _id: '$instructor',
      courses: { $sum: 1 },
      students: { $sum: '$totalStudents' },
      ratingSum: { $sum: { $cond: [{ $gt: ['$averageRating', 0] }, '$averageRating', 0] } },
      ratedCount: { $sum: { $cond: [{ $gt: ['$averageRating', 0] }, 1, 0] } }
    } }
  ]);
  const statMap = Object.fromEntries(agg.map(a => [a._id.toString(), a]));

  const data = instructors
    .map(i => {
      const s = statMap[i._id.toString()] || {};
      return {
        ...i,
        totalCourses: s.courses || 0,
        totalStudents: s.students || 0,
        averageRating: s.ratedCount ? +(s.ratingSum / s.ratedCount).toFixed(2) : 0
      };
    })
    .sort((a, b) => b.totalStudents - a.totalStudents);

  res.json({ success: true, data });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!user) throw new ApiError('User not found', 404);
  res.json({ success: true, data: user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError('User not found', 404);
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

// @desc    Update own profile
// @route   PUT /api/users/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'headline', 'bio', 'phone', 'expertise', 'socialLinks', 'timezone', 'paypalEmail'];
  const updates = {};
  allowedFields.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: user });
});

// @desc    Submit an application to become an instructor (with proof upload)
// @route   POST /api/users/instructor-application
exports.submitInstructorApplication = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user.role === 'instructor') throw new ApiError('You are already an instructor', 400);
  if (user.instructorApplication?.status === 'pending') {
    throw new ApiError('Your application is already under review', 400);
  }

  let proofUrl = '';
  if (req.file) {
    const result = await storageService.uploadFile(req.file, { folder: 'coursio/instructor-proofs' });
    proofUrl = result.secure_url;
  }
  if (!proofUrl) throw new ApiError('Please upload a proof document (ID, certificate, CV, etc.)', 400);

  user.instructorApplication = {
    status: 'pending',
    proofUrl,
    message: req.body.message || '',
    appliedAt: new Date(),
  };
  await user.save();
  res.status(201).json({ success: true, data: user.instructorApplication });
});

// @desc    Get my instructor application status
// @route   GET /api/users/instructor-application
exports.getMyInstructorApplication = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('role instructorApplication');
  res.json({ success: true, data: { role: user.role, application: user.instructorApplication } });
});

// @desc    Change own password
// @route   PUT /api/users/password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError('Both passwords required', 400);
  if (newPassword.length < 6) throw new ApiError('Password must be at least 6 characters', 400);

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) throw new ApiError('Current password is incorrect', 400);

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully' });
});

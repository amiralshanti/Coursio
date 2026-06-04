const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Wishlist = require('../models/Wishlist');
const Course = require('../models/Course');

exports.getMyWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .populate({
      path: 'course',
      select: 'title slug thumbnail price discountPrice isFree level averageRating totalReviews totalStudents totalLessons totalDuration instructor',
      populate: { path: 'instructor', select: 'name' },
    })
    .sort('-createdAt');

  res.json({ success: true, data: items.filter(i => i.course) });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError('Course not found', 404);

  const existing = await Wishlist.findOne({ user: req.user._id, course: course._id });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, data: { wishlisted: false } });
  }

  await Wishlist.create({ user: req.user._id, course: course._id });
  res.status(201).json({ success: true, data: { wishlisted: true } });
});

exports.checkWishlist = asyncHandler(async (req, res) => {
  const exists = await Wishlist.findOne({ user: req.user._id, course: req.params.courseId });
  res.json({ success: true, data: { wishlisted: !!exists } });
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  await Wishlist.findOneAndDelete({ user: req.user._id, course: req.params.courseId });
  res.json({ success: true, data: { wishlisted: false } });
});

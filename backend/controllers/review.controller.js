const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Review = require('../models/Review');
const Enrollment = require('../models/Enrollment');

exports.getCourseReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ course: req.params.courseId })
    .populate('student', 'name avatar')
    .sort('-createdAt');
  res.json({ success: true, data: reviews });
});

exports.createReview = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: req.params.courseId
  });
  if (!enrollment) throw new ApiError('Must be enrolled to review', 403);

  const existing = await Review.findOne({ student: req.user._id, course: req.params.courseId });
  if (existing) throw new ApiError('Already reviewed this course', 400);

  const review = await Review.create({
    student: req.user._id,
    course: req.params.courseId,
    rating: req.body.rating,
    comment: req.body.comment
  });

  await review.populate('student', 'name avatar');
  res.status(201).json({ success: true, data: review });
});

exports.updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError('Review not found', 404);
  if (review.student.toString() !== req.user._id.toString()) throw new ApiError('Not authorized', 403);

  // Only rating/comment are editable. Use save() so the average-rating hook runs.
  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();
  await review.populate('student', 'name avatar');
  res.json({ success: true, data: review });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError('Review not found', 404);
  if (review.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError('Not authorized', 403);
  }
  await Review.findOneAndDelete({ _id: review._id });
  res.json({ success: true, message: 'Review deleted' });
});

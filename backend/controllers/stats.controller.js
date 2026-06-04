const asyncHandler = require('../utils/asyncHandler');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');

// Public platform stats — REAL counts only, for honest homepage social proof.
exports.getPublicStats = asyncHandler(async (req, res) => {
  const [courses, instructors, students, certificates, ratingAgg] = await Promise.all([
    Course.countDocuments({ isPublished: true }),
    User.countDocuments({ role: 'instructor' }),
    Enrollment.countDocuments(),
    Certificate.countDocuments(),
    Course.aggregate([
      { $match: { isPublished: true, averageRating: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$averageRating' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      courses,
      instructors,
      students,        // total enrollments = learners reached
      certificates,
      averageRating: ratingAgg[0] ? Math.round(ratingAgg[0].avg * 10) / 10 : 0,
    },
  });
});

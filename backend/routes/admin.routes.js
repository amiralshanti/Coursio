const router = require('express').Router();
const { getDashboardStats, approveCourse, rejectCourse, getCourseForReview, getInstructorApplications, reviewInstructorApplication, getRevenue, getInstructorEarnings, adminGetUsers, adminUpdateUser, adminGetPayments } = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.put('/courses/:id/approve', approveCourse);
router.put('/courses/:id/reject', rejectCourse);
router.get('/courses/:id/review', getCourseForReview);
router.get('/instructor-applications', getInstructorApplications);
router.put('/instructor-applications/:userId', reviewInstructorApplication);
router.get('/revenue', getRevenue);
router.get('/instructor-earnings', getInstructorEarnings);
router.get('/users', adminGetUsers);
router.put('/users/:id', adminUpdateUser);
router.get('/payments', adminGetPayments);

module.exports = router;

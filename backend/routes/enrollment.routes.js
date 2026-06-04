const router = require('express').Router();
const { enroll, getMyEnrollments, getEnrollment, updateProgress, markComplete } = require('../controllers/enrollment.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/:courseId', protect, enroll);
router.get('/my', protect, getMyEnrollments);
router.get('/:courseId', protect, getEnrollment);
router.put('/:courseId/progress', protect, updateProgress);
router.put('/:courseId/complete', protect, markComplete);

module.exports = router;

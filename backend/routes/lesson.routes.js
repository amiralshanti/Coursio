const router = require('express').Router();
const { getCourseLessons, getLesson, createLesson, updateLesson, deleteLesson, reorderLessons } = require('../controllers/lesson.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');

router.get('/course/:courseId', protect, getCourseLessons);
router.get('/:id', protect, getLesson);
router.post('/course/:courseId', protect, authorize('instructor', 'admin'), upload.single('video'), createLesson);
router.put('/reorder', protect, authorize('instructor', 'admin'), reorderLessons);
router.put('/:id', protect, authorize('instructor', 'admin'), upload.single('video'), updateLesson);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteLesson);

module.exports = router;

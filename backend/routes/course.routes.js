const router = require('express').Router();
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse, getInstructorCourses, searchCourses, getFeaturedCourses } = require('../controllers/course.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');

router.get('/', getCourses);
router.get('/search', searchCourses);
router.get('/featured', getFeaturedCourses);
router.get('/instructor', protect, authorize('instructor', 'admin'), getInstructorCourses);
router.get('/:slug', getCourse);
router.post('/', protect, authorize('instructor', 'admin'), upload.single('thumbnail'), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), upload.single('thumbnail'), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);

module.exports = router;

const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }
});

const {
  getDashboardStats,
  getCourseAnalytics,
  getRevenueAnalytics,
  getStudentsList,
  createCourse,
  updateCourse,
  deleteCourse,
  getMyCourses,
  getCourseById,
  publishCourse,
  unpublishCourse,
  addLesson,
  updateLesson,
  deleteLesson,
  reorderLessons,
  uploadVideo,
  uploadThumbnail,
  uploadPromoVideo,
} = require('../controllers/instructor.controller');

router.use(protect);
router.use(authorize('instructor', 'admin'));

router.get('/dashboard', getDashboardStats);
router.get('/analytics/course/:courseId', getCourseAnalytics);
router.get('/analytics/revenue', getRevenueAnalytics);
router.get('/students', getStudentsList);

router.get('/courses', getMyCourses);
router.get('/courses/:id', getCourseById);
router.post('/courses', upload.single('thumbnail'), createCourse);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);
router.put('/courses/:id/publish', publishCourse);
router.put('/courses/:id/unpublish', unpublishCourse);
router.post('/courses/:id/thumbnail', upload.single('thumbnail'), uploadThumbnail);

router.post('/courses/:courseId/lessons', addLesson);
router.put('/lessons/:lessonId', updateLesson);
router.delete('/lessons/:lessonId', deleteLesson);
router.put('/courses/:courseId/lessons/reorder', reorderLessons);
router.post('/lessons/:lessonId/video', upload.single('video'), uploadVideo);
router.post('/courses/:id/promo-video', upload.single('video'), uploadPromoVideo);

module.exports = router;

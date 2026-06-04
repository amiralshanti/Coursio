const router = require('express').Router();
const { getCourseQuizzes, getQuiz, submitQuiz, createQuiz, updateQuiz, deleteQuiz } = require('../controllers/quiz.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/course/:courseId', protect, getCourseQuizzes);
router.get('/:id', protect, getQuiz);
router.post('/:id/submit', protect, submitQuiz);
router.post('/course/:courseId', protect, authorize('instructor', 'admin'), createQuiz);
router.put('/:id', protect, authorize('instructor', 'admin'), updateQuiz);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteQuiz);

module.exports = router;

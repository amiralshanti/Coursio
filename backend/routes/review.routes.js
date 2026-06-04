const router = require('express').Router();
const { getCourseReviews, createReview, updateReview, deleteReview } = require('../controllers/review.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/course/:courseId', getCourseReviews);
router.post('/course/:courseId', protect, createReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;

const router = require('express').Router();
const { getMyWishlist, toggleWishlist, checkWishlist, removeFromWishlist } = require('../controllers/wishlist.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/my', protect, getMyWishlist);
router.post('/:courseId', protect, toggleWishlist);
router.get('/:courseId', protect, checkWishlist);
router.delete('/:courseId', protect, removeFromWishlist);

module.exports = router;

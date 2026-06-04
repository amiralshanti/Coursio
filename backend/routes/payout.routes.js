const router = require('express').Router();
const {
  getMyPayouts, requestPayout, getAllPayouts, processPayout,
} = require('../controllers/payout.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Instructor
router.get('/me', protect, authorize('instructor', 'admin'), getMyPayouts);
router.post('/', protect, authorize('instructor', 'admin'), requestPayout);

// Admin
router.get('/', protect, authorize('admin'), getAllPayouts);
router.put('/:id', protect, authorize('admin'), processPayout);

module.exports = router;

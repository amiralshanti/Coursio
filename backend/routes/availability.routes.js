const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  getMyAvailability,
  setMyAvailability,
  getMyExceptions,
  addException,
  deleteException,
  getInstructorAvailableSlots,
} = require('../controllers/availability.controller');

router.get('/slots', getInstructorAvailableSlots); // public
router.get('/me', protect, authorize('instructor', 'admin'), getMyAvailability);
router.put('/me', protect, authorize('instructor', 'admin'), setMyAvailability);
router.get('/me/exceptions', protect, authorize('instructor', 'admin'), getMyExceptions);
router.post('/me/exceptions', protect, authorize('instructor', 'admin'), addException);
router.delete('/me/exceptions/:id', protect, authorize('instructor', 'admin'), deleteException);

module.exports = router;

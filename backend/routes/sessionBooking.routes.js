const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  createBooking,
  capturePayment,
  confirmStripeBooking,
  getMyBookings,
  getMyInstructorBookings,
  cancelBooking,
  addInstructorNotes,
} = require('../controllers/sessionBooking.controller');

router.post('/', protect, createBooking);
router.post('/:id/capture', protect, capturePayment);
router.post('/:id/stripe-confirm', protect, confirmStripeBooking);
router.get('/me', protect, getMyBookings);
router.get('/me/instructor', protect, authorize('instructor', 'admin'), getMyInstructorBookings);
router.patch('/:id/cancel', protect, cancelBooking);
router.patch('/:id/notes', protect, authorize('instructor', 'admin'), addInstructorNotes);

module.exports = router;

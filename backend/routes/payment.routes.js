const express = require('express');
const router = express.Router();
const {
  createCourseCheckout, capturePaypalPayment, paypalWebhook,
  createStripeCheckout, confirmStripePayment, stripeWebhook,
  getPaymentHistory,
} = require('../controllers/payment.controller');
const { protect, requireVerified } = require('../middleware/auth.middleware');

// Raw body for webhook routes is captured in server.js BEFORE express.json() runs.
// req.rawBody is already set — do NOT apply express.raw() here or it overwrites
// req.rawBody with an empty buffer (stream already consumed upstream).
router.post('/paypal/webhook', paypalWebhook);
router.post('/stripe/webhook', stripeWebhook);

router.post('/checkout/course/:courseId', protect, requireVerified, createCourseCheckout);
router.post('/paypal/capture', protect, capturePaypalPayment);
router.post('/checkout/stripe/course/:courseId', protect, requireVerified, createStripeCheckout);
router.post('/stripe/confirm', protect, confirmStripePayment);
router.get('/history', protect, getPaymentHistory);

module.exports = router;

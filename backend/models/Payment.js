const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  paymentMethod: { type: String, enum: ['paypal', 'stripe'], default: 'paypal', required: true },
  paymentType: { type: String, default: 'one_time' },
  paypalOrderId: { type: String },
  paypalCaptureId: { type: String },
  paypalCaptureStatus: { type: String },   // raw status from PayPal capture
  stripeSessionId: { type: String },       // Stripe Checkout Session id
  stripePaymentIntentId: { type: String }, // Stripe PaymentIntent id
  capturedAmount: { type: Number },        // amount actually charged
  webhookProcessed: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  instructorShare: { type: Number, required: true },
  platformFee: { type: Number, required: true },
  payoutStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
}, { timestamps: true });

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ instructor: 1, status: 1, createdAt: -1 });
paymentSchema.index({ course: 1, status: 1 });
paymentSchema.index({ paypalOrderId: 1 }, { unique: true, sparse: true }); // prevent double-processing
paymentSchema.index({ stripeSessionId: 1 }, { unique: true, sparse: true }); // prevent double-processing

module.exports = mongoose.model('Payment', paymentSchema);

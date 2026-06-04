const mongoose = require('mongoose');

const sessionBookingSchema = new mongoose.Schema({
  bookingType: { type: String, enum: ['one_on_one', 'group'], required: true },
  groupSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'GroupSession', index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sessionType: { type: mongoose.Schema.Types.ObjectId, ref: 'SessionType', required: true },
  scheduledAt: { type: Date, required: true, index: true },
  durationMinutes: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending_payment', 'confirmed', 'completed', 'cancelled', 'refunded'],
    default: 'pending_payment',
    index: true,
  },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  paypalOrderId: { type: String, index: true },
  paypalCaptureId: { type: String },
  stripeSessionId: { type: String, index: true },
  paidAt: { type: Date },
  meetLink: { type: String },
  googleEventId: { type: String },
  studentNotes: { type: String, maxlength: 1000 },
  instructorNotes: { type: String, maxlength: 1000 },
  cancelledAt: { type: Date },
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cancelReason: { type: String },
  refundedAt: { type: Date },
  refundAmount: { type: Number },
  reminderSent: { type: Boolean, default: false },
}, { timestamps: true });

sessionBookingSchema.index({ instructor: 1, scheduledAt: 1, status: 1 });
sessionBookingSchema.index({ student: 1, scheduledAt: -1 });

module.exports = mongoose.model('SessionBooking', sessionBookingSchema);

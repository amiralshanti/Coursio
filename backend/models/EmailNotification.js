const mongoose = require('mongoose');

const emailNotificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  recipientEmail: { type: String, required: true },
  type: {
    type: String,
    enum: [
      'enrollment_confirmation',
      'payment_confirmation',
      'new_lesson',
      'daily_digest',
      'instructor_announcement',
      'admin_announcement',
      'welcome',
      'certificate',
      'password_reset',
    ],
    required: true,
  },
  subject: { type: String, required: true },
  status: {
    type: String,
    enum: ['sent', 'failed', 'pending'],
    default: 'pending',
  },
  errorMessage: { type: String },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

emailNotificationSchema.index({ recipient: 1, createdAt: -1 });
emailNotificationSchema.index({ status: 1, createdAt: -1 });
emailNotificationSchema.index({ type: 1, createdAt: -1 });

module.exports = mongoose.model('EmailNotification', emailNotificationSchema);

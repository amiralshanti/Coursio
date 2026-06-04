const mongoose = require('mongoose');

const notificationPreferenceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  emailNotifications: { type: Boolean, default: true },
  dailyDigest: { type: Boolean, default: true },
  newLessonAlerts: { type: Boolean, default: true },
  enrollmentConfirmations: { type: Boolean, default: true },
  paymentConfirmations: { type: Boolean, default: true },
  instructorAnnouncements: { type: Boolean, default: true },
  adminAnnouncements: { type: Boolean, default: true },
}, { timestamps: true });

notificationPreferenceSchema.index({ user: 1 });

module.exports = mongoose.model('NotificationPreference', notificationPreferenceSchema);

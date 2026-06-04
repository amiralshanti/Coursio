const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 }, // 0=Sunday
  startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ }, // HH:MM
  endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  timezone: { type: String, default: 'UTC' },
}, { timestamps: true });

availabilitySchema.pre('validate', function (next) {
  if (this.startTime >= this.endTime) {
    return next(new Error('endTime must be after startTime'));
  }
  next();
});

availabilitySchema.index({ instructor: 1, dayOfWeek: 1 });

module.exports = mongoose.model('Availability', availabilitySchema);

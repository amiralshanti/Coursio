const mongoose = require('mongoose');

const availabilityExceptionSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: Date, required: true },
  isAvailable: { type: Boolean, default: false },
  startTime: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  endTime: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  reason: { type: String, maxlength: 200 },
}, { timestamps: true });

availabilityExceptionSchema.pre('validate', function (next) {
  if (this.isAvailable && this.startTime && this.endTime && this.startTime >= this.endTime) {
    return next(new Error('endTime must be after startTime'));
  }
  next();
});

availabilityExceptionSchema.index({ instructor: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('AvailabilityException', availabilityExceptionSchema);

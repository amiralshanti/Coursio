const mongoose = require('mongoose');

const sessionTypeSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, maxlength: 1000 },
  mode: { type: String, enum: ['one_on_one', 'group'], required: true },
  durationMinutes: { type: Number, required: true, min: 15, max: 240 },
  price: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'USD' },
  maxParticipants: { type: Number, min: 1, max: 50 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

sessionTypeSchema.pre('save', function (next) {
  if (this.mode === 'one_on_one') {
    this.maxParticipants = 1;
  } else if (!this.maxParticipants || this.maxParticipants < 2) {
    this.maxParticipants = 2;
  }
  next();
});

sessionTypeSchema.index({ instructor: 1, isActive: 1 });

module.exports = mongoose.model('SessionType', sessionTypeSchema);

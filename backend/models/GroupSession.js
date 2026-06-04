const mongoose = require('mongoose');

const groupSessionSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sessionType: { type: mongoose.Schema.Types.ObjectId, ref: 'SessionType', required: true },
  scheduledAt: { type: Date, required: true, index: true },
  durationMinutes: { type: Number, required: true },
  maxParticipants: { type: Number, required: true },
  currentParticipants: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  meetLink: { type: String },
  googleEventId: { type: String },
}, { timestamps: true });

groupSessionSchema.index({ instructor: 1, scheduledAt: 1, status: 1 });

module.exports = mongoose.model('GroupSession', groupSessionSchema);

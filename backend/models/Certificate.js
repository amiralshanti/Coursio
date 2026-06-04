const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const certificateSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrollment: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment', required: true },
  certificateId: { type: String, unique: true, default: () => uuidv4().slice(0, 12).toUpperCase() },
  verificationUrl: { type: String },
  pdfUrl: { type: String },
  issuedAt: { type: Date, default: Date.now },
  studentName: { type: String, required: true },
  courseTitle: { type: String, required: true },
  instructorName: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Certificate', certificateSchema);

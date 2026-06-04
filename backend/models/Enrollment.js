const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrolledAt: { type: Date, default: Date.now },
  enrollmentType: { type: String, enum: ['free', 'purchased', 'subscription'], default: 'purchased' },
  progress: {
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    lastLesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
    percentage: { type: Number, default: 0 },
    lastAccessedAt: { type: Date }
  },
  isCompleted: { type: Boolean, default: false },
  completedAt: { type: Date },
  certificateIssued: { type: Boolean, default: false },
  certificate: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate' },
}, { timestamps: true });

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ course: 1, enrolledAt: -1 }); // getStudentsList sort
enrollmentSchema.index({ student: 1, enrolledAt: -1 }); // my-courses sort

module.exports = mongoose.model('Enrollment', enrollmentSchema);

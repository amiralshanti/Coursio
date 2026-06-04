const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  section: { type: String, default: 'General' },
  order: { type: Number, required: true },
  type: { type: String, enum: ['video', 'article', 'text', 'quiz'], default: 'video' },
  videoUrl: { type: String },
  videoPublicId: { type: String },
  videoStatus: { type: String, enum: ['empty', 'uploading', 'processing', 'ready'], default: 'empty' },
  videoDuration: { type: Number, default: 0 },
  videoSize: { type: Number, default: 0 },
  videoOriginalName: { type: String },
  content: { type: String },
  isFreePreview: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: false },
  resources: [{
    title: { type: String },
    fileUrl: { type: String },
    publicId: { type: String },
    fileType: { type: String },
    fileSize: { type: Number }
  }]
}, { timestamps: true });

lessonSchema.index({ course: 1, order: 1 });

lessonSchema.post('save', async function() {
  try {
    const Lesson = this.constructor;
    const stats = await Lesson.aggregate([
      { $match: { course: this.course } },
      { $group: {
        _id: '$course',
        totalLessons: { $sum: 1 },
        totalDuration: { $sum: '$videoDuration' }
      }}
    ]);
    if (stats.length > 0) {
      await mongoose.model('Course').findByIdAndUpdate(this.course, {
        totalLessons: stats[0].totalLessons,
        totalDuration: stats[0].totalDuration
      });
    }
  } catch (e) { /* ignore */ }
});

module.exports = mongoose.model('Lesson', lessonSchema);

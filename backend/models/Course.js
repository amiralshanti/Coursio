const mongoose = require('mongoose');
const slugify = require('slugify');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  shortDescription: { type: String, maxlength: 200 },
  thumbnail: { type: String, default: '' },
  thumbnailPublicId: { type: String },
  previewVideo: { type: String },
  promoVideoUrl: { type: String },
  promoVideoPublicId: { type: String },
  promoVideoStatus: { type: String, enum: ['none', 'uploading', 'processing', 'ready'], default: 'none' },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  price: { type: Number, required: true, default: 0, min: 0 },
  discountPrice: { type: Number, min: 0, default: null },
  isFree: { type: Boolean, default: false },
  currency: { type: String, default: 'USD' },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'all'], default: 'all' },
  language: { type: String, default: 'Arabic' },
  tags: [{ type: String }],
  requirements: [{ type: String }],
  whatYouWillLearn: [{ type: String }],
  targetAudience: [{ type: String }],
  sections: [{
    title: { type: String, required: true },
    order: { type: Number, required: true }
  }],
  totalLessons: { type: Number, default: 0 },
  totalDuration: { type: Number, default: 0 },
  totalStudents: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  publishedAt: { type: Date },
  // Admin approval workflow: instructors submit → admin reviews → publishes
  reviewStatus: { type: String, enum: ['draft', 'pending', 'approved', 'rejected'], default: 'draft' },
  submittedAt: { type: Date },
  reviewedAt: { type: Date },
  rejectionReason: { type: String, default: '' },
  hasCertificate: { type: Boolean, default: true },
  hasQuiz: { type: Boolean, default: false },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

courseSchema.virtual('lessons', {
  ref: 'Lesson', localField: '_id', foreignField: 'course'
});

courseSchema.virtual('effectivePrice').get(function() {
  if (this.isFree) return 0;
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

courseSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  if (this.price === 0) this.isFree = true;
  next();
});

courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ instructor: 1, isPublished: 1 });
courseSchema.index({ category: 1, isPublished: 1 });
courseSchema.index({ slug: 1 });
courseSchema.index({ price: 1 });

module.exports = mongoose.model('Course', courseSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
  headline: { type: String, default: '', maxlength: 120 }, // short professional title
  bio: { type: String, default: '', maxlength: 2000 },
  phone: { type: String, default: '' },
  expertise: [String],
  socialLinks: {
    website: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    twitter: { type: String, default: '' },
    youtube: { type: String, default: '' }
  },
  timezone: { type: String, default: 'UTC' },
  paypalEmail: { type: String, default: '' }, // instructor payout account
  // Instructor application — users sign up as students and apply to teach; admin approves
  instructorApplication: {
    status: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
    proofUrl: { type: String, default: '' },   // uploaded credential/proof document
    message: { type: String, default: '' },    // applicant's note
    appliedAt: { type: Date },
    reviewedAt: { type: Date },
    reviewNote: { type: String, default: '' },  // admin's note on rejection
  },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false }, // instructor "verified" badge (admin-set)
  // Email verification (separate from the instructor badge above)
  emailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String, select: false },   // sha256 hash of the raw token
  emailVerificationExpire: { type: Date, select: false },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

userSchema.methods.generateToken = function() {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

module.exports = mongoose.model('User', userSchema);

const crypto = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const emailService = require('../services/email.service');
const storageService = require('../services/cloudflare.service');

const sendToken = (user, statusCode, res, extra = {}) => {
  const token = user.generateToken();
  const cookieDays = Number(process.env.JWT_COOKIE_EXPIRE) || 30;
  const options = {
    expires: new Date(Date.now() + cookieDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
  };
  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    token,
    ...extra,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      instructorApplication: user.instructorApplication,
      emailVerified: user.emailVerified,
    }
  });
};

// Generate a one-time email-verification token; store its hash + 24h expiry on the user.
const createEmailVerifyToken = (user) => {
  const raw = crypto.randomBytes(32).toString('hex');
  user.emailVerificationToken = crypto.createHash('sha256').update(raw).digest('hex');
  user.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000;
  return raw;
};

// In dev (or when no email provider is configured) we hand the link back so the
// user can verify without a real inbox. In configured production we do not leak it.
const devVerifyLink = (url) =>
  (process.env.NODE_ENV !== 'production' || !emailService.isConfigured()) ? url : undefined;

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new ApiError('Email already registered', 400);

  // Everyone signs up as a student. Becoming an instructor requires applying
  // (uploading proof) and admin approval — handled via the instructor application flow.
  const user = await User.create({ name, email, password, role: 'student' });

  // Issue an email-verification token (dev-safe: link is logged/returned, never blocks signup)
  const rawToken = createEmailVerifyToken(user);
  await user.save({ validateBeforeSave: false });
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${rawToken}`;
  try { await emailService.sendVerificationEmail(user, verifyUrl); } catch (e) {}
  if (devVerifyLink(verifyUrl)) console.log(`[Email:dev] Verify link for ${email}: ${verifyUrl}`);

  // wantsInstructor → route into the application flow; verifyUrl present only in dev/unconfigured
  sendToken(user, 201, res, { wantsInstructor: role === 'instructor', verifyUrl: devVerifyLink(verifyUrl) });
});

// @desc   Verify email via token
// @route  POST /api/auth/verify-email   body: { token }
exports.verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) throw new ApiError('Verification token required', 400);

  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpire: { $gt: Date.now() },
  }).select('+emailVerificationToken +emailVerificationExpire');

  if (!user) throw new ApiError('This verification link is invalid or has expired', 400);

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: 'Email verified successfully' });
});

// @desc   Resend the verification email
// @route  POST /api/auth/resend-verification  (auth required, rate-limited)
exports.resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError('User not found', 404);
  if (user.emailVerified) throw new ApiError('Your email is already verified', 400);

  const rawToken = createEmailVerifyToken(user);
  await user.save({ validateBeforeSave: false });
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${rawToken}`;
  try { await emailService.sendVerificationEmail(user, verifyUrl); } catch (e) {}
  if (devVerifyLink(verifyUrl)) console.log(`[Email:dev] Verify link for ${user.email}: ${verifyUrl}`);

  res.json({ success: true, message: 'Verification email sent', verifyUrl: devVerifyLink(verifyUrl) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError('Email and password required', 400);

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError('Invalid credentials', 401);
  }

  sendToken(user, 200, res);
});

exports.logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', { expires: new Date(Date.now() + 10 * 1000), httpOnly: true });
  res.json({ success: true, message: 'Logged out' });
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, phone, expertise, socialLinks } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, bio, phone, expertise, socialLinks },
    { new: true, runValidators: true }
  );
  res.json({ success: true, data: user });
});

exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    throw new ApiError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();
  sendToken(user, 200, res);
});

exports.updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError('No image provided', 400);

  const result = await storageService.uploadFile(req.file, {
    folder: 'coursio/avatars',
    transformation: [{ width: 200, height: 200, crop: 'fill' }]
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: result.secure_url },
    { new: true }
  );

  res.json({ success: true, data: user });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new ApiError('No user with that email', 404);

  const resetToken = crypto.randomBytes(20).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  try {
    await emailService.sendPasswordReset(user, resetUrl);
    res.json({ success: true, message: 'Reset email sent' });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError('Email could not be sent', 500);
  }
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  // Atomically find & claim the token so it can only be used once
  const user = await User.findOneAndUpdate(
    { resetPasswordToken, resetPasswordExpire: { $gt: Date.now() } },
    { $unset: { resetPasswordToken: '', resetPasswordExpire: '' } },
    { new: false }
  ).select('+password');

  if (!user) throw new ApiError('Invalid or expired token', 400);

  user.password = req.body.password;
  await user.save();

  sendToken(user, 200, res);
});

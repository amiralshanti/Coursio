const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized — no token provided',
      code: 'NO_TOKEN'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User no longer exists',
        code: 'USER_NOT_FOUND'
      });
    }
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        error: 'Account has been deactivated',
        code: 'ACCOUNT_DISABLED'
      });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Token is invalid or expired',
      code: 'INVALID_TOKEN'
    });
  }
};

// Gate sensitive actions behind email verification.
// Opt-in via REQUIRE_EMAIL_VERIFICATION=true — OFF by default so local dev never breaks.
exports.requireVerified = (req, res, next) => {
  if (process.env.REQUIRE_EMAIL_VERIFICATION !== 'true') return next();
  if (req.user?.emailVerified) return next();
  return res.status(403).json({
    success: false,
    error: 'Please verify your email address to continue',
    code: 'EMAIL_NOT_VERIFIED',
  });
};

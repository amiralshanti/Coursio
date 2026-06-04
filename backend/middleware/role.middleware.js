const ApiError = require('../utils/ApiError');

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(`Role '${req.user.role}' not authorized`, 403));
    }
    next();
  };
};

// Subscription model removed — this middleware is kept as a no-op for compatibility
exports.isSubscribed = (req, res, next) => next();

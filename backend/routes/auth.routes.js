const router = require('express').Router();
const { register, login, logout, getMe, forgotPassword, resetPassword, updateProfile, updatePassword, updateAvatar, verifyEmail, resendVerification } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { uploadImage } = require('../middleware/upload.middleware');
const { validateRegister, validateLogin, validatePasswordReset, validate } = require('../utils/validators');

router.post('/register', validateRegister, validate, register);
router.post('/login', validateLogin, validate, login);
router.post('/logout', protect, logout);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', protect, resendVerification);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);
router.put('/avatar', protect, uploadImage.single('avatar'), updateAvatar);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', validatePasswordReset, validate, resetPassword);

module.exports = router;

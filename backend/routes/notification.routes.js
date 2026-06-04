const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  getMyPreferences,
  updateMyPreferences,
  getNotificationStats,
  getEmailHistory,
  sendAnnouncement,
  toggleDailyDigest,
} = require('../controllers/notification.controller');

// ── User preference routes (any authenticated user) ─────────────────────────
router.get('/preferences', protect, getMyPreferences);
router.put('/preferences', protect, updateMyPreferences);

// ── Admin-only routes ───────────────────────────────────────────────────────
router.get('/admin/stats', protect, authorize('admin'), getNotificationStats);
router.get('/admin/history', protect, authorize('admin'), getEmailHistory);
router.post('/admin/announce', protect, authorize('admin'), sendAnnouncement);
router.put('/admin/daily-digest', protect, authorize('admin'), toggleDailyDigest);

module.exports = router;

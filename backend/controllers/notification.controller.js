const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const EmailNotification = require('../models/EmailNotification');
const NotificationPreference = require('../models/NotificationPreference');
const User = require('../models/User');
const emailService = require('../services/email.service');

// ── User endpoints ──────────────────────────────────────────────────────────

exports.getMyPreferences = asyncHandler(async (req, res) => {
  let prefs = await NotificationPreference.findOne({ user: req.user._id });
  if (!prefs) {
    prefs = await NotificationPreference.create({ user: req.user._id });
  }
  res.json({ success: true, data: prefs });
});

exports.updateMyPreferences = asyncHandler(async (req, res) => {
  const allowed = [
    'emailNotifications', 'dailyDigest', 'newLessonAlerts',
    'enrollmentConfirmations', 'paymentConfirmations',
    'instructorAnnouncements', 'adminAnnouncements',
  ];
  const updates = {};
  allowed.forEach(key => {
    if (req.body[key] !== undefined) updates[key] = Boolean(req.body[key]);
  });

  const prefs = await NotificationPreference.findOneAndUpdate(
    { user: req.user._id },
    { $set: updates },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  res.json({ success: true, data: prefs });
});

// ── Admin endpoints ─────────────────────────────────────────────────────────

exports.getNotificationStats = asyncHandler(async (req, res) => {
  const [totalSubscribed, totalSent, totalFailed, recentEmails] = await Promise.all([
    // Users with email notifications enabled (or no preference record = enabled)
    (async () => {
      const optedOut = await NotificationPreference.countDocuments({ emailNotifications: false });
      const totalUsers = await User.countDocuments({ isActive: true });
      return totalUsers - optedOut;
    })(),
    EmailNotification.countDocuments({ status: 'sent' }),
    EmailNotification.countDocuments({ status: 'failed' }),
    EmailNotification.find()
      .sort('-createdAt')
      .limit(20)
      .populate('recipient', 'name email')
      .populate('course', 'title')
      .lean(),
  ]);

  const dailyDigestEnabled = await (async () => {
    const optedOut = await NotificationPreference.countDocuments({ dailyDigest: false });
    const totalUsers = await User.countDocuments({ isActive: true });
    return totalUsers - optedOut;
  })();

  // Emails by type (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const byType = await EmailNotification.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: { type: '$type', status: '$status' }, count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    data: {
      totalSubscribed,
      dailyDigestEnabled,
      totalSent,
      totalFailed,
      recentEmails,
      byType,
    },
  });
});

exports.getEmailHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, type, status } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const filter = {};
  if (type) filter.type = type;
  if (status) filter.status = status;

  const [total, emails] = await Promise.all([
    EmailNotification.countDocuments(filter),
    EmailNotification.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit))
      .populate('recipient', 'name email')
      .populate('course', 'title')
      .lean(),
  ]);

  res.json({ success: true, data: emails, total, page: Number(page), limit: Number(limit) });
});

exports.sendAnnouncement = asyncHandler(async (req, res) => {
  const { subject, message, audience } = req.body;
  if (!subject || !message) throw new ApiError('Subject and message are required', 400);

  // audience: 'all' | 'students' | 'instructors'
  const filter = { isActive: true };
  if (audience === 'students') filter.role = 'student';
  else if (audience === 'instructors') filter.role = 'instructor';

  const users = await User.find(filter).select('_id name email').lean();

  // Send in background — don't block the response, but log results
  (async () => {
    let sent = 0;
    let failed = 0;
    for (const user of users) {
      try {
        await emailService.sendAnnouncement(user, subject, message, 'admin_announcement');
        sent++;
      } catch {
        failed++;
      }
    }
    console.log(`[Announcement] Finished: sent=${sent} failed=${failed} total=${users.length}`);
  })();

  res.json({
    success: true,
    message: `Sending announcement to ${users.length} user(s) in the background`,
    recipientCount: users.length,
  });
});

exports.toggleDailyDigest = asyncHandler(async (req, res) => {
  const { enabled } = req.body;
  if (typeof enabled !== 'boolean') throw new ApiError('enabled must be a boolean', 400);

  // The daily digest cron runs on individual user preferences (NotificationPreference.dailyDigest).
  // There is no global on/off switch — each user controls their own digest opt-in.
  // This endpoint returns the current effective status for admin visibility.
  const optedOut = await NotificationPreference.countDocuments({ dailyDigest: false });
  const totalUsers = await User.countDocuments({ isActive: true });
  const subscribedCount = totalUsers - optedOut;

  res.json({
    success: true,
    message: enabled
      ? `Daily digest is active. ${subscribedCount} user(s) are subscribed.`
      : 'Daily digest runs per-user. Users manage their own preference in settings.',
    enabled,
    subscribedCount,
  });
});

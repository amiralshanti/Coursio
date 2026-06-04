const nodemailer = require('nodemailer');
const EmailNotification = require('../models/EmailNotification');
const NotificationPreference = require('../models/NotificationPreference');

class EmailService {
  constructor() {
    // A provider is "configured" only when SMTP host + credentials are present.
    // Without it (local dev) we log emails to the console instead of sending — never block the app.
    this.configured = !!(process.env.SMTP_HOST && process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD);
    this.transporter = this.configured
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          auth: { user: process.env.SMTP_EMAIL, pass: process.env.SMTP_PASSWORD },
        })
      : null;
    if (!this.configured) {
      console.log('[Email] No SMTP configured — emails are logged to the console (dev-safe mode).');
    }
  }

  isConfigured() { return this.configured; }

  /**
   * Check if a user has opted in for a given notification type.
   * Returns true (send) by default if no preference record exists.
   */
  async _isOptedIn(userId, preferenceKey) {
    if (!userId) return true;
    const pref = await NotificationPreference.findOne({ user: userId }).lean();
    if (!pref) return true;
    if (pref.emailNotifications === false) return false; // master kill-switch
    return pref[preferenceKey] !== false;
  }

  /**
   * Core send method — sends the email and logs it to EmailNotification.
   */
  async _send(to, subject, html, { userId, type, courseId, lessonId, metadata, replyTo } = {}) {
    const logData = {
      recipient: userId,
      recipientEmail: to,
      type: type || 'welcome',
      subject,
      course: courseId,
      lesson: lessonId,
      metadata,
    };

    // Dev-safe: with no provider configured, log instead of sending and never throw.
    if (!this.configured) {
      logData.status = 'skipped';
      console.log(`[Email:dev] To: ${to} | Subject: ${subject}`);
      EmailNotification.create(logData).catch(() => {});
      return;
    }

    try {
      const mailOptions = {
        from: `"Coursio" <${process.env.SMTP_EMAIL}>`,
        to, subject, html,
      };
      if (replyTo) mailOptions.replyTo = replyTo;
      await this.transporter.sendMail(mailOptions);
      logData.status = 'sent';
    } catch (err) {
      logData.status = 'failed';
      logData.errorMessage = err.message;
    }

    // Always log — recipient is optional in schema so system emails without a userId still get tracked
    EmailNotification.create(logData).catch(() => {});

    if (logData.status === 'failed') {
      throw new Error(logData.errorMessage);
    }
  }

  // ── Public methods ──────────────────────────────────────────────────────

  async sendVerificationEmail(user, verifyUrl) {
    await this._send(user.email, 'Verify your Coursio email', `
      <h1>Welcome, ${user.name}!</h1>
      <p>Please confirm your email address to secure your account.</p>
      <p><a href="${verifyUrl}" style="display:inline-block;background:#1E73FF;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600">Verify my email</a></p>
      <p>Or paste this link into your browser:<br>${verifyUrl}</p>
      <p>This link expires in 24 hours.</p>
    `, { userId: user._id, type: 'welcome' });
  }

  async sendWelcome(user) {
    await this._send(user.email, 'Welcome to Coursio!', `
      <h1>Welcome, ${user.name}!</h1>
      <p>Start exploring thousands of courses today.</p>
      <a href="${process.env.CLIENT_URL}/courses">Browse Courses</a>
    `, { userId: user._id, type: 'welcome' });
  }

  async sendEnrollmentConfirmation(user, course) {
    if (!(await this._isOptedIn(user._id, 'enrollmentConfirmations'))) return;
    const templates = require('../utils/emailTemplates');
    const { subject, html } = templates.enrollmentConfirmationEmail({
      userName: user.name,
      courseTitle: course.title,
      courseSlug: course.slug,
    });
    await this._send(user.email, subject, html, {
      userId: user._id, type: 'enrollment_confirmation', courseId: course._id,
    });
  }

  async sendPaymentConfirmation(user, course, amount) {
    if (!(await this._isOptedIn(user._id, 'paymentConfirmations'))) return;
    const templates = require('../utils/emailTemplates');
    const { subject, html } = templates.paymentConfirmationEmail({
      userName: user.name,
      courseTitle: course.title,
      amount,
      courseSlug: course.slug,
    });
    await this._send(user.email, subject, html, {
      userId: user._id, type: 'payment_confirmation', courseId: course._id,
      metadata: { amount },
    });
  }

  async sendNewLessonNotification(user, course, lesson) {
    if (!(await this._isOptedIn(user._id, 'newLessonAlerts'))) return;
    const templates = require('../utils/emailTemplates');
    const { subject, html } = templates.newLessonEmail({
      studentName: user.name,
      courseTitle: course.title,
      lessonTitle: lesson.title,
      courseSlug: course.slug,
    });
    await this._send(user.email, subject, html, {
      userId: user._id, type: 'new_lesson', courseId: course._id, lessonId: lesson._id,
    });
  }

  async sendDailyDigest(user, courses) {
    if (!(await this._isOptedIn(user._id, 'dailyDigest'))) return;
    const templates = require('../utils/emailTemplates');
    const { subject, html } = templates.dailyDigestEmail({
      userName: user.name,
      courses,
    });
    await this._send(user.email, subject, html, {
      userId: user._id, type: 'daily_digest',
    });
  }

  async sendAnnouncement(user, announcementSubject, message, type = 'admin_announcement') {
    const prefKey = type === 'instructor_announcement' ? 'instructorAnnouncements' : 'adminAnnouncements';
    if (!(await this._isOptedIn(user._id, prefKey))) return;
    const templates = require('../utils/emailTemplates');
    const { subject, html } = templates.announcementEmail({
      recipientName: user.name,
      subject: announcementSubject,
      message,
    });
    await this._send(user.email, subject, html, {
      userId: user._id, type,
    });
  }

  async sendCertificate(user, certificate) {
    await this._send(user.email, `Your Certificate for ${certificate.courseTitle}`, `
      <h1>Congratulations, ${user.name}!</h1>
      <p>You've completed <strong>${certificate.courseTitle}</strong>.</p>
      <p>Certificate ID: ${certificate.certificateId}</p>
      <a href="${certificate.pdfUrl}">Download Certificate</a>
      <a href="${certificate.verificationUrl}">Verify Certificate</a>
    `, { userId: user._id, type: 'certificate' });
  }

  async sendPasswordReset(user, resetUrl) {
    await this._send(user.email, 'Password Reset - Coursio', `
      <h1>Password Reset</h1>
      <p>Click below to reset your password (expires in 10 minutes):</p>
      <a href="${resetUrl}">Reset Password</a>
    `, { userId: user._id, type: 'password_reset' });
  }
}

module.exports = new EmailService();

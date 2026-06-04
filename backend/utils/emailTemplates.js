/**
 * Booking email templates — all return { subject, html }.
 */

function formatDateTime(date) {
  return new Date(date).toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  });
}

const BRAND_COLOR = '#FF5A5F';
const CLIENT_URL = () => process.env.CLIENT_URL || 'http://localhost:3000';

function wrap(body) {
  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#1a1a1a;">
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:24px;font-weight:700;color:${BRAND_COLOR};">Coursio</span>
      </div>
      ${body}
      <hr style="border:none;border-top:1px solid #eee;margin:32px 0 16px;" />
      <p style="font-size:12px;color:#999;text-align:center;">
        Coursio &mdash; <a href="${CLIENT_URL()}" style="color:${BRAND_COLOR};text-decoration:none;">coursio.com</a>
      </p>
    </div>
  `;
}

function meetButton(meetLink) {
  if (!meetLink) return '';
  return `
    <div style="text-align:center;margin:24px 0;">
      <a href="${meetLink}" style="display:inline-block;background:${BRAND_COLOR};color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">
        Join Google Meet
      </a>
    </div>
  `;
}

exports.bookingConfirmationStudent = ({ studentName, instructorName, sessionTitle, scheduledAt, meetLink, duration }) => ({
  subject: `Booking Confirmed: ${sessionTitle}`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">Booking Confirmed!</h2>
    <p>Hi ${studentName},</p>
    <p>Your session has been booked successfully.</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:4px 0;"><strong>Session:</strong> ${sessionTitle}</p>
      <p style="margin:4px 0;"><strong>Instructor:</strong> ${instructorName}</p>
      <p style="margin:4px 0;"><strong>When:</strong> ${formatDateTime(scheduledAt)}</p>
      <p style="margin:4px 0;"><strong>Duration:</strong> ${duration} minutes</p>
    </div>
    ${meetButton(meetLink)}
    <p style="font-size:13px;color:#666;">You'll receive a reminder 1 hour before the session.</p>
  `),
});

exports.bookingConfirmationInstructor = ({ instructorName, studentName, sessionTitle, scheduledAt, meetLink, studentNotes }) => ({
  subject: `New Booking: ${sessionTitle}`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">New Session Booked</h2>
    <p>Hi ${instructorName},</p>
    <p>A student has booked a session with you.</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:4px 0;"><strong>Session:</strong> ${sessionTitle}</p>
      <p style="margin:4px 0;"><strong>Student:</strong> ${studentName}</p>
      <p style="margin:4px 0;"><strong>When:</strong> ${formatDateTime(scheduledAt)}</p>
      ${studentNotes ? `<p style="margin:4px 0;"><strong>Student Notes:</strong> ${studentNotes}</p>` : ''}
    </div>
    ${meetButton(meetLink)}
  `),
});

exports.bookingCancellationEmail = ({ recipientName, sessionTitle, scheduledAt, refundAmount, cancelledBy }) => ({
  subject: `Session Cancelled: ${sessionTitle}`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">Session Cancelled</h2>
    <p>Hi ${recipientName},</p>
    <p>The following session has been cancelled${cancelledBy ? ` by ${cancelledBy}` : ''}.</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:4px 0;"><strong>Session:</strong> ${sessionTitle}</p>
      <p style="margin:4px 0;"><strong>Scheduled:</strong> ${formatDateTime(scheduledAt)}</p>
      ${refundAmount > 0 ? `<p style="margin:4px 0;"><strong>Refund:</strong> $${refundAmount.toFixed(2)}</p>` : ''}
    </div>
    ${refundAmount > 0 ? '<p style="font-size:13px;color:#666;">Your refund will be processed within 5-10 business days.</p>' : ''}
  `),
});

exports.bookingReminderEmail = ({ recipientName, sessionTitle, scheduledAt, meetLink }) => ({
  subject: `Reminder: ${sessionTitle} starts in 1 hour`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">Session Starting Soon!</h2>
    <p>Hi ${recipientName},</p>
    <p>Your session is starting in about 1 hour.</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:4px 0;"><strong>Session:</strong> ${sessionTitle}</p>
      <p style="margin:4px 0;"><strong>When:</strong> ${formatDateTime(scheduledAt)}</p>
    </div>
    ${meetButton(meetLink)}
    <p style="font-size:13px;color:#666;">Make sure your camera and microphone are working before the session.</p>
  `),
});

// ── Notification email templates ────────────────────────────────────────────

function actionButton(href, label) {
  return `
    <div style="text-align:center;margin:24px 0;">
      <a href="${href}" style="display:inline-block;background:${BRAND_COLOR};color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">
        ${label}
      </a>
    </div>
  `;
}

exports.newLessonEmail = ({ studentName, courseTitle, lessonTitle, courseSlug }) => ({
  subject: `New Lesson: ${lessonTitle} — ${courseTitle}`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">New Lesson Available!</h2>
    <p>Hi ${studentName},</p>
    <p>A new lesson has been added to <strong>${courseTitle}</strong>.</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:4px 0;"><strong>Lesson:</strong> ${lessonTitle}</p>
      <p style="margin:4px 0;"><strong>Course:</strong> ${courseTitle}</p>
    </div>
    ${actionButton(`${CLIENT_URL()}/learn/${courseSlug}`, 'Start Learning')}
  `),
});

exports.paymentConfirmationEmail = ({ userName, courseTitle, amount, courseSlug }) => ({
  subject: `Payment Confirmed — ${courseTitle}`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">Payment Confirmed!</h2>
    <p>Hi ${userName},</p>
    <p>Your payment has been processed successfully.</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:4px 0;"><strong>Course:</strong> ${courseTitle}</p>
      <p style="margin:4px 0;"><strong>Amount:</strong> $${Number(amount).toFixed(2)}</p>
    </div>
    ${actionButton(`${CLIENT_URL()}/learn/${courseSlug}`, 'Start Course')}
    <p style="font-size:13px;color:#666;">A receipt has been added to your payment history.</p>
  `),
});

exports.enrollmentConfirmationEmail = ({ userName, courseTitle, courseSlug }) => ({
  subject: `You're enrolled in ${courseTitle}!`,
  html: wrap(`
    <h2 style="margin:0 0 8px;">You're Enrolled!</h2>
    <p>Hi ${userName},</p>
    <p>You have successfully enrolled in <strong>${courseTitle}</strong>.</p>
    ${actionButton(`${CLIENT_URL()}/learn/${courseSlug}`, 'Start Learning')}
    <p style="font-size:13px;color:#666;">Happy learning!</p>
  `),
});

exports.dailyDigestEmail = ({ userName, courses }) => {
  const courseRows = courses.map(c => `
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:12px 0;">
      <p style="margin:0 0 4px;font-weight:600;">${c.courseTitle}</p>
      <p style="margin:0;font-size:13px;color:#666;">
        ${c.newLessons} new lesson${c.newLessons !== 1 ? 's' : ''} added
      </p>
    </div>
  `).join('');

  return {
    subject: 'Your Daily Course Digest — Coursio',
    html: wrap(`
      <h2 style="margin:0 0 8px;">Your Daily Digest</h2>
      <p>Hi ${userName},</p>
      <p>Here's what's new in your enrolled courses:</p>
      ${courseRows}
      ${actionButton(`${CLIENT_URL()}/my-courses`, 'Go to My Courses')}
    `),
  };
};

exports.announcementEmail = ({ recipientName, subject, message }) => ({
  subject: subject || 'Announcement from Coursio',
  html: wrap(`
    <h2 style="margin:0 0 8px;">${subject || 'Announcement'}</h2>
    <p>Hi ${recipientName},</p>
    <div style="background:#f9fafb;border-radius:12px;padding:16px;margin:16px 0;line-height:1.6;">
      ${message}
    </div>
    ${actionButton(`${CLIENT_URL()}`, 'Visit Coursio')}
    <p style="font-size:12px;color:#999;">You can manage your email preferences in your <a href="${CLIENT_URL()}/dashboard/settings" style="color:${BRAND_COLOR};text-decoration:none;">account settings</a>.</p>
  `),
});

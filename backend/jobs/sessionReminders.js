const cron = require('node-cron');
const SessionBooking = require('../models/SessionBooking');
const User = require('../models/User');
const SessionType = require('../models/SessionType');
const emailService = require('../services/email.service');
const { bookingReminderEmail } = require('../utils/emailTemplates');

// Run every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  try {
    const now = new Date();
    const from = new Date(now.getTime() + 55 * 60 * 1000); // 55 min from now
    const to = new Date(now.getTime() + 65 * 60 * 1000);   // 65 min from now

    const bookings = await SessionBooking.find({
      status: 'confirmed',
      reminderSent: false,
      scheduledAt: { $gte: from, $lte: to },
    })
      .populate('student', 'name email')
      .populate('instructor', 'name email')
      .populate('sessionType', 'title');

    for (const booking of bookings) {
      const sessionTitle = booking.sessionType?.title || 'Session';

      // Send to student
      if (booking.student?.email) {
        const tmpl = bookingReminderEmail({
          recipientName: booking.student.name,
          sessionTitle,
          scheduledAt: booking.scheduledAt,
          meetLink: booking.meetLink,
        });
        try { await emailService._send(booking.student.email, tmpl.subject, tmpl.html); } catch {}
      }

      // Send to instructor
      if (booking.instructor?.email) {
        const tmpl = bookingReminderEmail({
          recipientName: booking.instructor.name,
          sessionTitle,
          scheduledAt: booking.scheduledAt,
          meetLink: booking.meetLink,
        });
        try { await emailService._send(booking.instructor.email, tmpl.subject, tmpl.html); } catch {}
      }

      booking.reminderSent = true;
      await booking.save();
    }

    if (bookings.length > 0) {
      console.log(`[Cron] Sent ${bookings.length} session reminder(s)`);
    }
  } catch (err) {
    console.error('[Cron] Session reminder error:', err.message);
  }
});

console.log('[Cron] Session reminders scheduled (every 15 minutes)');

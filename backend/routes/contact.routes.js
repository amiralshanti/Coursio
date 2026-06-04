const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const emailService = require('../services/email.service');

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, error: 'Too many contact requests. Please try again in an hour.' },
});

const validate = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters').escape(),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('subject').trim().isLength({ min: 3, max: 200 }).withMessage('Subject must be 3-200 characters').escape(),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters').escape(),
];

router.post('/', contactLimiter, validate, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, error: errors.array()[0].msg });
  }

  const { name, email, subject, message } = req.body;

  try {
    const adminEmail = process.env.CONTACT_EMAIL || process.env.SMTP_EMAIL;

    // Notification to admin
    await emailService._send(
      adminEmail,
      `[Coursio Contact] ${subject}`,
      `<h2>New Contact Form Submission</h2>
       <p><strong>From:</strong> ${name} (${email})</p>
       <p><strong>Subject:</strong> ${subject}</p>
       <hr />
       <p>${message.replace(/\n/g, '<br>')}</p>`,
      email // replyTo
    );

    // Confirmation to sender
    await emailService._send(
      email,
      'We received your message - Coursio',
      `<h2>Thanks for reaching out, ${name}!</h2>
       <p>We've received your message and will get back to you within 24-48 hours.</p>
       <p><strong>Your message:</strong></p>
       <blockquote style="border-left:3px solid #FF5A5F;padding-left:12px;color:#555;">${message.replace(/\n/g, '<br>')}</blockquote>
       <p>— The Coursio Team</p>`
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Contact form email error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to send message. Please try again later.' });
  }
});

module.exports = router;

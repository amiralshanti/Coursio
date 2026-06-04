const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Security & parsing middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
// CLIENT_URL may be a single origin or a comma-separated list (e.g. apex + www + vercel preview)
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    // allow same-origin / non-browser requests (no Origin header) and any whitelisted origin
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
}));

// Serve locally uploaded files (used when R2 is not configured)
app.use('/uploads', express.static(uploadsDir));
// Capture raw body for PayPal webhook signature verification BEFORE express.json parses it
app.use('/api/payments/paypal/webhook', (req, res, next) => {
  let data = '';
  req.setEncoding('utf8');
  req.on('data', chunk => { data += chunk; });
  req.on('end', () => { req.rawBody = Buffer.from(data); next(); });
});
// Capture raw body (exact bytes) for Stripe webhook signature verification
app.use('/api/payments/stripe/webhook', (req, res, next) => {
  const chunks = [];
  req.on('data', chunk => chunks.push(chunk));
  req.on('end', () => { req.rawBody = Buffer.concat(chunks); next(); });
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Sanitize request data — prevent NoSQL injection & HTTP parameter pollution
app.use(mongoSanitize());
app.use(hpp());

// Rate limiting — general API
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

// Stricter rate limiting for auth endpoints (prevent brute-force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 10 : 100,
  message: { success: false, error: 'Too many attempts, please try again after 15 minutes' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/resend-verification', authLimiter);
app.use('/api/auth/verify-email', authLimiter);

// API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/courses', require('./routes/course.routes'));
app.use('/api/lessons', require('./routes/lesson.routes'));
app.use('/api/enrollments', require('./routes/enrollment.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
app.use('/api/certificates', require('./routes/certificate.routes'));
app.use('/api/reviews', require('./routes/review.routes'));
app.use('/api/quizzes', require('./routes/quiz.routes'));
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/instructor', require('./routes/instructor.routes'));
app.use('/api/payouts', require('./routes/payout.routes'));
app.use('/api/stats', require('./routes/stats.routes'));
app.use('/api/wishlist', require('./routes/wishlist.routes'));
app.use('/api/contact', require('./routes/contact.routes'));
app.use('/api/session-types', require('./routes/sessionType.routes'));
app.use('/api/availability', require('./routes/availability.routes'));
app.use('/api/group-sessions', require('./routes/groupSession.routes'));
app.use('/api/session-bookings', require('./routes/sessionBooking.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));

// Health check — useful for uptime monitoring and load balancers
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Error handling middleware
app.use(require('./middleware/error.middleware'));

// Validate critical env vars at startup
if (!process.env.MONGO_URI) {
  console.error('FATAL: MONGO_URI is not set in .env');
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set in .env');
  process.exit(1);
}

// Connect DB and start server
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    // Start cron jobs
    require('./jobs/sessionReminders');
    require('./jobs/dailyDigest');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('DB connection failed:', err));

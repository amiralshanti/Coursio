const Stripe = require('stripe');

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.warn('[Stripe] STRIPE_SECRET_KEY not set — Stripe payments disabled');
} else {
  console.log(`[Stripe] Configured — mode: ${secretKey.startsWith('sk_live') ? 'LIVE' : 'TEST'}`);
}

const stripe = secretKey ? new Stripe(secretKey) : null;

function ensure() {
  if (!stripe) throw new Error('Stripe is not configured (STRIPE_SECRET_KEY missing)');
  return stripe;
}

// Create a hosted Checkout Session for a single course purchase.
// amount is in dollars; Stripe expects the smallest currency unit (cents).
async function createCheckoutSession({ course, amount, userId, clientUrl }) {
  return ensure().checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(amount * 100),
        product_data: {
          name: course.title,
          description: course.shortDescription || undefined,
          images: course.thumbnail ? [course.thumbnail] : undefined,
        },
      },
    }],
    // courseId/userId resolved server-side on return — never trusted from the client
    metadata: { courseId: course._id.toString(), userId: userId.toString() },
    success_url: `${clientUrl}/payment/stripe/capture?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientUrl}/payment/cancel`,
  });
}

// Hosted Checkout for a meeting/session booking.
async function createBookingCheckoutSession({ booking, title, amount, clientUrl }) {
  return ensure().checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(amount * 100),
        product_data: { name: title || 'Live session booking' },
      },
    }],
    metadata: { bookingId: booking._id.toString(), kind: 'booking' },
    success_url: `${clientUrl}/bookings/${booking._id}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientUrl}/dashboard/bookings`,
  });
}

async function retrieveSession(sessionId) {
  return ensure().checkout.sessions.retrieve(sessionId);
}

function constructWebhookEvent(rawBody, signature) {
  return ensure().webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
}

module.exports = { stripe, createCheckoutSession, createBookingCheckoutSession, retrieveSession, constructWebhookEvent };

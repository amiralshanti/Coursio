/**
 * One-time migration: update any Payment records that have paymentMethod: 'stripe'
 * to 'paypal', and unset the dead stripePaymentIntentId field.
 *
 * Usage: cd backend && node scripts/migrate-stripe.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

async function migrate() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI not set');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const Payment = mongoose.connection.collection('payments');

  // Update paymentMethod from 'stripe' to 'paypal'
  const methodResult = await Payment.updateMany(
    { paymentMethod: 'stripe' },
    { $set: { paymentMethod: 'paypal' } }
  );
  console.log(`Updated paymentMethod on ${methodResult.modifiedCount} payment(s)`);

  // Remove dead stripePaymentIntentId and stripeCustomerId fields
  const unsetResult = await Payment.updateMany(
    { stripePaymentIntentId: { $exists: true } },
    { $unset: { stripePaymentIntentId: '' } }
  );
  console.log(`Removed stripePaymentIntentId from ${unsetResult.modifiedCount} payment(s)`);

  // Also clean User.stripeCustomerId
  const User = mongoose.connection.collection('users');
  const userResult = await User.updateMany(
    { stripeCustomerId: { $exists: true } },
    { $unset: { stripeCustomerId: '' } }
  );
  console.log(`Removed stripeCustomerId from ${userResult.modifiedCount} user(s)`);

  await mongoose.disconnect();
  console.log('Migration complete');
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});

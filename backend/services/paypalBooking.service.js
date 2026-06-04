/**
 * PayPal service wrapper for session bookings.
 * Reuses the core PayPal service (buildClient, getAccessToken).
 */
const paypal = require('@paypal/checkout-server-sdk');
const paypalService = require('./paypal.service');

// Reuse the same buildClient pattern
function buildClient() {
  const mode = process.env.PAYPAL_MODE;
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !secret) throw new Error('[PayPal] Missing credentials in .env');

  const environment = mode === 'live'
    ? new paypal.core.LiveEnvironment(clientId, secret)
    : new paypal.core.SandboxEnvironment(clientId, secret);

  return new paypal.core.PayPalHttpClient(environment);
}

/**
 * Create a PayPal order for a booking.
 */
async function createBookingOrder({ bookingId, amount, currency = 'USD', returnUrl, cancelUrl }) {
  const client = buildClient();

  const request = new paypal.orders.OrdersCreateRequest();
  request.prefer('return=representation');
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [{
      custom_id: bookingId.toString(),
      amount: { currency_code: currency, value: amount.toFixed(2) },
      description: 'Coursio Session Booking',
    }],
    application_context: {
      brand_name: 'Coursio',
      landing_page: 'LOGIN',
      user_action: 'PAY_NOW',
      return_url: returnUrl,
      cancel_url: cancelUrl,
    },
  });

  const response = await client.execute(request);
  const approvalUrl = response.result.links?.find(l => l.rel === 'approve')?.href;

  if (!approvalUrl) throw new Error('[PayPal] No approval URL returned for booking order');

  return { orderId: response.result.id, approvalUrl };
}

/**
 * Capture a booking order after user approval.
 */
async function captureBookingOrder(orderId) {
  const client = buildClient();
  const request = new paypal.orders.OrdersCaptureRequest(orderId);
  request.requestBody({});

  const response = await client.execute(request);
  const capture = response.result.purchase_units?.[0]?.payments?.captures?.[0];

  return {
    captureId: capture?.id || '',
    status: response.result.status,
    payerEmail: response.result.payer?.email_address || '',
  };
}

/**
 * Refund a captured booking payment.
 */
async function refundBooking(captureId, amount) {
  const accessToken = await paypalService.getAccessToken();
  const apiBase = process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
  const host = apiBase.replace('https://', '');

  const https = require('https');
  const body = JSON.stringify({
    amount: { value: amount.toFixed(2), currency_code: 'USD' },
  });

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: host,
      path: `/v2/payments/captures/${captureId}/refund`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ refundId: parsed.id, status: parsed.status });
          } else {
            reject(new Error(`PayPal refund failed: ${JSON.stringify(parsed)}`));
          }
        } catch {
          reject(new Error(`PayPal refund parse error: ${data}`));
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

module.exports = { createBookingOrder, captureBookingOrder, refundBooking };

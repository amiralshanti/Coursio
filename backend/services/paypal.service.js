/**
 * PayPal Service
 *
 * Environment switching is controlled entirely by PAYPAL_MODE in .env:
 *   PAYPAL_MODE=sandbox  → sandbox.paypal.com  (use sandbox credentials)
 *   PAYPAL_MODE=live     → paypal.com           (use live credentials)
 */

const paypal = require('@paypal/checkout-server-sdk');
const https = require('https');

function getApiBase() {
  return process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

// Validate and print PayPal config once at startup
function validateConfig() {
  const mode = process.env.PAYPAL_MODE;
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !secret) {
    console.error('[PayPal] ERROR: PAYPAL_CLIENT_ID or PAYPAL_CLIENT_SECRET not set in .env');
    return;
  }
  if (!mode || !['sandbox', 'live'].includes(mode)) {
    console.error('[PayPal] ERROR: PAYPAL_MODE must be "sandbox" or "live" in .env. Got:', mode);
    return;
  }

  console.log(`[PayPal] Mode       : ${mode.toUpperCase()}`);
  console.log(`[PayPal] API base   : ${getApiBase()}`);
  console.log(`[PayPal] Client ID  : ${clientId.slice(0, 14)}...`);
}

validateConfig();

/**
 * Build a fresh PayPal HTTP client on every call.
 */
function buildClient() {
  const mode = process.env.PAYPAL_MODE;
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !secret) throw new Error('[PayPal] Missing credentials in .env');
  if (!mode || !['sandbox', 'live'].includes(mode)) {
    throw new Error(`[PayPal] Invalid PAYPAL_MODE "${mode}". Must be "sandbox" or "live".`);
  }

  const environment = mode === 'sandbox'
    ? new paypal.core.SandboxEnvironment(clientId, secret)
    : new paypal.core.LiveEnvironment(clientId, secret);

  return new paypal.core.PayPalHttpClient(environment);
}

/**
 * Make a raw HTTPS request to PayPal API (for endpoints not covered by the SDK).
 */
function httpsRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

class PayPalService {
  /**
   * Get a short-lived OAuth2 access token from PayPal.
   */
  async getAccessToken() {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const secret = process.env.PAYPAL_CLIENT_SECRET;
    const apiBase = getApiBase();
    const host = apiBase.replace('https://', '');
    const credentials = Buffer.from(`${clientId}:${secret}`).toString('base64');

    const result = await httpsRequest({
      hostname: host,
      path: '/v1/oauth2/token',
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      }
    }, 'grant_type=client_credentials');

    if (result.statusCode !== 200 || !result.body.access_token) {
      throw new Error(`[PayPal] Failed to get access token: ${JSON.stringify(result.body)}`);
    }

    return result.body.access_token;
  }

  /**
   * Create a PayPal order and return the approval URL to redirect the user to.
   * Embeds courseId in custom_id so the backend can look it up without trusting the client.
   */
  async createOrder(course) {
    const mode = process.env.PAYPAL_MODE || 'sandbox';
    const client = buildClient();
    const amount = (course.discountPrice || course.price).toFixed(2);
    const returnUrl = `${process.env.CLIENT_URL}/payment/paypal/capture`;
    const cancelUrl = `${process.env.CLIENT_URL}/courses/${course.slug}`;

    console.log(`[PayPal] Creating order | mode=${mode} | course="${course.title}" | amount=${amount}`);

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{
        custom_id: course._id.toString(),  // stored server-side, never trust client
        amount: {
          currency_code: course.currency || 'USD',
          value: amount
        },
        description: course.title.slice(0, 127)
      }],
      application_context: {
        brand_name: 'Coursio',
        landing_page: 'LOGIN',
        user_action: 'PAY_NOW',
        return_url: returnUrl,
        cancel_url: cancelUrl
      }
    });

    let response;
    try {
      response = await client.execute(request);
    } catch (err) {
      console.error('[PayPal] Order creation failed:', err.statusCode, err.message);
      throw new Error(`PayPal order creation failed (${mode} mode): ${err.message || 'Unknown error'}`);
    }

    const approvalUrl = response.result.links?.find(l => l.rel === 'approve')?.href;
    if (!approvalUrl) {
      throw new Error('[PayPal] No approval URL returned. Check credentials and mode.');
    }

    console.log(`[PayPal] Order created: ${response.result.id}`);
    return { orderId: response.result.id, approvalUrl };
  }

  /**
   * Retrieve order details from PayPal (without capturing).
   * Used to validate amount and courseId before capture.
   */
  async getOrder(orderId) {
    const client = buildClient();
    const request = new paypal.orders.OrdersGetRequest(orderId);

    let response;
    try {
      response = await client.execute(request);
    } catch (err) {
      console.error('[PayPal] getOrder failed:', err.statusCode, err.message);
      throw new Error(`PayPal getOrder failed: ${err.message || 'Unknown error'}`);
    }

    return response.result;
  }

  /**
   * Capture an approved PayPal order.
   */
  async captureOrder(orderId) {
    const mode = process.env.PAYPAL_MODE || 'sandbox';
    const client = buildClient();

    console.log(`[PayPal] Capturing order: ${orderId} | mode=${mode}`);

    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    let response;
    try {
      response = await client.execute(request);
    } catch (err) {
      console.error('[PayPal] Capture failed:', err.statusCode, err.message);
      throw new Error(`PayPal capture failed (${mode} mode): ${err.message || 'Unknown error'}`);
    }

    console.log(`[PayPal] Capture status: ${response.result.status}`);
    return response;
  }

  /**
   * Verify a PayPal webhook signature using PayPal's verification API.
   * Requires PAYPAL_WEBHOOK_ID to be set in .env.
   * rawBody must be the raw Buffer/string exactly as received.
   */
  async verifyWebhookSignature({ headers, rawBody }) {
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    if (!webhookId) {
      throw new Error('[PayPal] PAYPAL_WEBHOOK_ID not set in .env');
    }

    const accessToken = await this.getAccessToken();
    const apiBase = getApiBase();
    const host = apiBase.replace('https://', '');

    const payload = JSON.stringify({
      auth_algo: headers['paypal-auth-algo'],
      cert_url: headers['paypal-cert-url'],
      transmission_id: headers['paypal-transmission-id'],
      transmission_sig: headers['paypal-transmission-sig'],
      transmission_time: headers['paypal-transmission-time'],
      webhook_id: webhookId,
      webhook_event: JSON.parse(rawBody.toString())
    });

    const result = await httpsRequest({
      hostname: host,
      path: '/v1/notifications/verify-webhook-signature',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, payload);

    if (result.statusCode !== 200) {
      throw new Error(`[PayPal] Webhook verification HTTP ${result.statusCode}: ${JSON.stringify(result.body)}`);
    }

    return result.body.verification_status === 'SUCCESS';
  }
}

module.exports = new PayPalService();

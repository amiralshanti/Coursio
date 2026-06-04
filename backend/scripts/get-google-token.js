/**
 * Run this script to get a Google OAuth2 refresh token.
 *
 * 1. Run: node scripts/get-google-token.js
 * 2. Open the URL it prints in your browser
 * 3. Sign in and allow access
 * 4. Copy the "code" parameter from the redirect URL
 * 5. Paste it when prompted
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const http = require('http');
const { google } = require('googleapis');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:3333';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('FATAL: Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file');
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent',
  scope: ['https://www.googleapis.com/auth/calendar'],
});

console.log('\n=== Google OAuth2 Setup ===\n');
console.log('Opening a temporary server on http://localhost:3333...\n');
console.log('Open this URL in your browser:\n');
console.log(authUrl);
console.log('\nSign in, allow access, and you will be redirected back.\n');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:3333');
  const code = url.searchParams.get('code');

  if (!code) {
    res.writeHead(400, { 'Content-Type': 'text/html' });
    res.end('<h2>No code found. Try again.</h2>');
    return;
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <h2 style="color:green">Success!</h2>
      <p>Your refresh token has been printed in the terminal.</p>
      <p>You can close this tab.</p>
    `);

    console.log('\n=== SUCCESS ===\n');
    console.log('GOOGLE_REFRESH_TOKEN=' + tokens.refresh_token);
    console.log('\nAdd this to your backend/.env file.\n');

    server.close();
    process.exit(0);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/html' });
    res.end(`<h2 style="color:red">Error: ${err.message}</h2>`);
    console.error('Error:', err.message);
  }
});

server.listen(3333, () => {
  console.log('Waiting for Google callback on http://localhost:3333...');
});

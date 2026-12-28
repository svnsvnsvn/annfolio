// Vercel serverless function for Spotify authentication
// This handles the OAuth callback and shows me the new refresh token, once, on the page. It's never written in the logs.
//
// To reconnect Spotify (one-time setup), open this link yourself. Never put the admin key in
// front-end code: anything starting with VITE_ gets copied into the public JavaScript.
//   https://accounts.spotify.com/authorize?client_id=<SPOTIFY_CLIENT_ID>&response_type=code
//     &scope=user-read-currently-playing%20user-read-recently-played%20user-read-playback-state
//     &show_dialog=true&redirect_uri=<url-encoded https://svn7svn.com/api/spotify-auth?key=<ADMIN_SECRET_KEY>>
import { same } from './_lib/desk.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check for admin access - simple protection
  const { key } = req.query;
  const expectedKey = process.env.ADMIN_SECRET_KEY;

  // no key set up means nobody gets in
  if (!expectedKey || !same(key || '', expectedKey)) {
    return res.status(403).json({ 
      error: 'Unauthorized access',
      hint: 'Admin key required'
    });
  }

  const { code, error } = req.query;

  if (error) {
    return res.status(400).json({ error: 'Spotify said no' });
  }

  if (!code) {
    return res.status(400).json({ error: 'No authorization code provided' });
  }

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')}`
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: process.env.SPOTIFY_REDIRECT_URI
      })
    });

    if (!tokenResponse.ok) {
      const errorBody = await tokenResponse.text();
      console.error('Token exchange failed:', errorBody);
      throw new Error(`Failed to exchange code for tokens: ${tokenResponse.status}`);
    }

    const tokens = await tokenResponse.json();

    if (!tokens.refresh_token) throw new Error('spotify sent no refresh token');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(200).send(`spotify is connected.\n\nput this in vercel as SPOTIFY_REFRESH_TOKEN, redeploy, then close this page:\n\n${tokens.refresh_token}\n`);

  } catch (error) {
    console.error('Spotify auth error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

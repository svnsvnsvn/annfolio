// Vercel serverless function for Spotify authentication
// This handles the OAuth callback and stores your refresh token
//
// To reconnect Spotify (one-time setup), open this link yourself. Never put the admin key in
// front-end code: anything starting with VITE_ gets copied into the public JavaScript.
//   https://accounts.spotify.com/authorize?client_id=<SPOTIFY_CLIENT_ID>&response_type=code
//     &scope=user-read-currently-playing%20user-read-recently-played%20user-read-playback-state
//     &show_dialog=true&redirect_uri=<url-encoded https://svn7svn.com/api/spotify-auth?key=<ADMIN_SECRET_KEY>>

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check for admin access - simple protection
  const { key } = req.query;
  const expectedKey = process.env.ADMIN_SECRET_KEY;

  // no key set up means nobody gets in
  if (!expectedKey || key !== expectedKey) {
    return res.status(403).json({ 
      error: 'Unauthorized access',
      hint: 'Admin key required'
    });
  }

  const { code, error } = req.query;

  if (error) {
    return res.status(400).json({ error: `Spotify auth error: ${error}` });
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

    // Log the refresh token for environment variables
    console.log('🎯 SPOTIFY_REFRESH_TOKEN=' + tokens.refresh_token);
    console.log('Add this to your Vercel environment variables and redeploy.');

    // Redirect to success page
    return res.redirect('/?spotify=success');

  } catch (error) {
    console.error('Spotify auth error:', error.message);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
}

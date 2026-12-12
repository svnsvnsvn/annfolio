// Simplified Spotify service - calls the backend instead of Spotify directly.
// In local dev, vite proxies /api to the live site.

// Same-origin API, so it works on svn7svn.com and on Vercel preview links
const API_BASE = '/api';

class SpotifyService {
  // Get your current track from your backend (no auth needed for visitors)
  async getCurrentTrack() {
    try {
      const response = await fetch(`${API_BASE}/spotify-current`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch current track');
      }

      const data = await response.json();
      return data.track;
    } catch (error) {
      console.error('Error fetching current track:', error);
      return null;
    }
  }

  // The last few songs, newest first (for "life outside of work")
  async getRecentTracks(count = 5) {
    try {
      const response = await fetch(`${API_BASE}/spotify-current?recent=${count}`);
      if (!response.ok) throw new Error('Failed to fetch recent tracks');
      const data = await response.json();
      return data.recent || [];
    } catch (error) {
      console.error('Error fetching recent tracks:', error);
      return [];
    }
  }

  // Admin function: Generate auth URL for you to authenticate (one-time setup)
  getAuthUrl() {
    const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
    const ADMIN_KEY = import.meta.env.VITE_ADMIN_SECRET_KEY;
    
    const scopes = [
      'user-read-currently-playing',
      'user-read-recently-played',
      'user-read-playback-state'
    ].join(' ');

    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      response_type: 'code',
      redirect_uri: `https://svn7svn.com/api/spotify-auth?key=${ADMIN_KEY}`,
      scope: scopes,
      show_dialog: 'true'
    });

    return `https://accounts.spotify.com/authorize?${params}`;
  }
}

export default new SpotifyService()

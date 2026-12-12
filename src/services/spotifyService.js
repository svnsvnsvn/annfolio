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
}

export default new SpotifyService()

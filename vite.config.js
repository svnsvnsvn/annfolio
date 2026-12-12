import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import rssFeed from './scripts/rss-feed.js'

export default defineConfig({
  plugins: [react(), rssFeed()],
  server: {
    proxy: {
      '/api': {
        target: 'https://svn7svn.com',
        changeOrigin: true,
      },
    },
  },
})

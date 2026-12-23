import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import rssFeed from './scripts/rss-feed.js'
import annPage from './scripts/ann-page.js'
import plainText from './scripts/plain-text.js'

export default defineConfig({
  plugins: [react(), rssFeed(), plainText(), annPage()],
  server: {
    proxy: {
      '/api': {
        target: 'https://svn7svn.com',
        changeOrigin: true,
      },
    },
  },
})

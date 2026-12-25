import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import rssFeed from './scripts/rss-feed.js'
import pages from './scripts/pages.js'
import plainText from './scripts/plain-text.js'

export default defineConfig({
  plugins: [react(), rssFeed(), plainText(), pages()],
  server: {
    proxy: {
      '/api': {
        target: 'https://svn7svn.com',
        changeOrigin: true,
      },
    },
  },
})

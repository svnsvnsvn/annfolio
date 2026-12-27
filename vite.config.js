import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pages from './scripts/pages.js'
import plainText from './scripts/plain-text.js'

export default defineConfig({
  plugins: [react(), plainText(), pages()],
  server: {
    proxy: {
      '/api': {
        target: 'https://svn7svn.com',
        changeOrigin: true,
      },
    },
  },
})

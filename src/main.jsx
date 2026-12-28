import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { ThemeProvider } from './context/ThemeContext'
import App from './App.jsx'
import { openFrontDoor } from './frontDoor'
import './index.css'
import './styles/room.css'
import './styles/minimal.css'
import './styles/sleepy.css'
import './styles/pixels.css'
import './styles/layout.css'
import './styles/cloth.css'
import './styles/ds.css'
import './styles/posy.css'

openFrontDoor()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <App />
        {/* private page view stats in the Vercel dashboard: no cookies, totals only */}
        <Analytics />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
)

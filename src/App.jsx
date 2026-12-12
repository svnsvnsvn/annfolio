import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useTheme } from './context/hooks'
import CommandPalette from './components/CommandPalette'
import SpotifyWidget from './components/SpotifyWidget'
import ToroLoader from './components/ToroLoader'
import RoomLayout from './components/room/RoomLayout'
import SimpleLayout from './components/simple/SimpleLayout'
import { SimpleHome, SimpleWork, SimpleNote, SimpleContact } from './components/simple/SimplePages'
import Home from './pages/room/Home'
import About from './pages/room/About'
import Work, { WorksList } from './pages/room/Works'
import Research from './pages/room/Research'
import Contact from './pages/room/Contact'
import Note, { NotesList } from './pages/room/Notes'
import Life from './pages/room/Life'
import Food, { FoodList } from './pages/room/Food'
import Guestbook from './pages/room/Guestbook'
import NotFound from './pages/room/NotFound'

function CuteSite() {
  return (
    <RoomLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/works" element={<WorksList />} />
        <Route path="/works/:slug" element={<Work />} />
        <Route path="/projects" element={<Navigate to="/works" replace />} />
        <Route path="/research" element={<Research />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/notes" element={<NotesList />} />
        <Route path="/notes/:slug" element={<Note />} />
        <Route path="/life" element={<Life />} />
        <Route path="/food" element={<FoodList />} />
        <Route path="/food/:slug" element={<Food />} />
        <Route path="/guestbook" element={<Guestbook />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </RoomLayout>
  )
}

function SimpleSite() {
  return (
    <SimpleLayout>
      <Routes>
        <Route path="/works/:slug" element={<SimpleWork />} />
        <Route path="/notes/:slug" element={<SimpleNote />} />
        <Route path="/contact" element={<SimpleContact />} />
        {/* simple mode is a one-pager: every other address shows the home page */}
        <Route path="*" element={<SimpleHome />} />
      </Routes>
    </SimpleLayout>
  )
}

function Site() {
  const { mode } = useTheme()
  const [isLoading, setIsLoading] = useState(false)
  const location = useLocation()

  // Toro shows up briefly when moving between pages
  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 800)
    window.scrollTo(0, 0)
    return () => clearTimeout(timer)
  }, [location.pathname])

  return (
    <>
      <ToroLoader isLoading={isLoading} />
      {mode === 'simple' ? <SimpleSite /> : <CuteSite />}
      <CommandPalette />
      {/* the cute view has its own now playing box, so the floating one is for simple mode */}
      {mode === 'simple' && <SpotifyWidget />}
    </>
  )
}

export default Site

import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect, useRef } from 'react'
import { useTheme } from './context/hooks'
import Neko from './components/Neko'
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
import Credits from './pages/room/Credits'
import NotFound from './pages/room/NotFound'
import SkipLink from './components/SkipLink'
import { goTo } from './goTo'
import { works } from './data/site'

// my private page. it only downloads when someone goes there.
const Desk = lazy(() => import('./pages/room/Desk'))

function CuteSite() {
  return (
    <RoomLayout>
      <Neko />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/works" element={<WorksList />} />
        <Route path="/works/:slug" element={<Work />} />
        <Route path="/projects" element={<Navigate to="/works" replace />} />
        <Route path="/research" element={<Research />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog" element={<NotesList />} />
        <Route path="/blog/:slug" element={<Note />} />
        <Route path="/life" element={<Life />} />
        <Route path="/food" element={<FoodList />} />
        <Route path="/food/:slug" element={<Food />} />
        <Route path="/guestbook" element={<Guestbook />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/desk" element={<Suspense fallback={null}><Desk /></Suspense>} />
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
        <Route path="/blog/:slug" element={<SimpleNote />} />
        <Route path="/contact" element={<SimpleContact />} />
        {/* simple mode is a one-pager: every other address shows the home page */}
        <Route path="*" element={<SimpleHome />} />
      </Routes>
    </SimpleLayout>
  )
}

// each page gets its own browser tab title, so tabs, history and bookmarks are easy to tell apart
const pageNames = {
  '/about': 'about me', '/works': 'works', '/research': 'research', '/contact': 'say hi',
  '/blog': 'blog', '/life': 'life outside of work', '/food': 'yummy eats', '/guestbook': 'guestbook', '/credits': 'credits', '/desk': 'my drawer'
}

function pageTitle(path, mode) {
  const site = 'svn7svn'
  const [, section, slug] = path.split('/')
  if (section === 'works' && slug) {
    const w = works.find((x) => x.slug === slug)
    return w ? `${w.name} ♡ ${mode === 'simple' ? 'Ann Ubaka' : site}` : site
  }
  if (mode === 'simple') return path === '/contact' ? "let's connect ♡ Ann Ubaka" : 'Ann Ubaka'
  return pageNames['/' + section] ? `${pageNames['/' + section]} ♡ ${site}` : site
}

function Site() {
  const { mode } = useTheme()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = pageTitle(location.pathname, mode)
  }, [location.pathname, mode])

  // the page swaps without a real page load, so say where you are now. the first page is left alone
  const here = location.pathname + location.hash + mode
  const was = useRef(here)
  useEffect(() => {
    if (was.current === here) return
    was.current = here
    goTo(location.hash)
  }, [here, location.hash])

  return <><SkipLink />{mode === 'simple' ? <SimpleSite /> : <CuteSite />}</>
}

export default Site

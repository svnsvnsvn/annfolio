import { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../context/hooks'
import { links, hasNewNote } from '../../data/site'
import { setSound, sound, soundIsOn } from '../../sounds'
import Box from './Box'
import NowPlaying from './NowPlaying'
import Calendar from './Calendar'
import Visitors from './Visitors'
import SleepyMe from './SleepyMe'
import Mood from './Mood'
import Peek from './Peek'
import Blinkies from './Blinkies'
import ColorOfTheDay from './ColorOfTheDay'

const marquee = "welcome ♡ ようこそ！ ♡ nnọọ ♡ willkommen ♡ this is seven's little corner of the web ♡ please make yourself at home (*´▽`*) ♡ "

function Logo() {
  const colors = ['#E795AB', '#F2D46B', '#93A86A', '#A9C4E4']
  return (
    <div className="logo" style={{ fontFamily: "'Hachi Maru Pop', cursive", fontSize: 54, lineHeight: 1, letterSpacing: 1 }}>
      {'svn7svn'.split('').map((c, i) => <span key={i} style={{ color: colors[i % 4] }}>{c}</span>)}
    </div>
  )
}

// The cute homepage shell: banner, three columns and footer. Pages go in the middle.
function RoomLayout({ children }) {
  const { theme, toggleTheme, toggleMode } = useTheme()
  const dark = theme === 'dark'
  const [noisy, setNoisy] = useState(soundIsOn)
  const { pathname } = useLocation()
  const flipLamp = () => {
    sound(dark ? 'lampOn' : 'lampOff')
    toggleTheme()
  }
  const flipSound = () => {
    setSound(!noisy)
    setNoisy(!noisy)
    sound('pop')
  }
  const home = pathname === '/'
  // the profile column is only on home and about, so shorter pages aren't left with a tall empty middle
  const withMe = home || pathname === '/about'
  // same reason: the player only goes where the middle is long enough to sit beside it
  const hasPlayer = home || pathname.startsWith('/works')
  const nav = (to, label, extra) => (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>{label}{extra}</NavLink>
  )

  return (
    <div className={dark ? 'room dark' : 'room'}>
      <div className="bg">
        <div className="page">
          <header className="hd">
          <div className="ban">
            <SleepyMe />
            <div style={{ position: 'absolute', left: 24, top: 22 }}>
              <Link to="/" style={{ textDecoration: 'none' }} aria-label="svn7svn home"><Logo /></Link>
              <div className="jp tip subname" role="img" aria-label="seven's homepage, written in japanese" data-tip="seven's homepage" style={{ display: 'inline-block', fontSize: 15, margin: '6px 0 0 3px' }}>セブンのホームページ</div>
            </div>
          </div>
          <div className="strip">
            <div className="modes">
              view: <button className="lk" onClick={flipLamp}>{dark ? 'day mode' : 'night mode'}</button>
              &nbsp;&nbsp; <button className="lk" onClick={toggleMode}>simple mode</button>
              &nbsp;&nbsp; <button className="lk" onClick={flipSound} title={noisy ? 'turn sounds off' : 'turn sounds on'}>{noisy ? 'sound off' : 'sound on'}</button>
            </div>
          </div>

          <div className="ribbon">
            <div className="mq pxf" aria-hidden="true">{marquee}{marquee}</div>
          </div>
          </header>

          <div className={home ? 'cols even' : 'cols'}>
            <div className="lcol" style={{ width: 170, flex: 'none' }}>
              <nav className="navs" aria-label="site menu">
              <Box title="wander" innerClass="nav">
                {nav('/', 'home')}{nav('/about', 'about me')}{nav('/works', 'works')}{nav('/research', 'research')}{nav('/contact', 'say hi')}
              </Box>
              <Box title="personal" innerClass="nav">
                {nav('/notes', 'notes', hasNewNote() && <span className="new blink">new!</span>)}
                {nav('/life', 'life outside of work')}
                {nav('/food', 'yummy eats')}
                {nav('/guestbook', 'guestbook')}
              </Box>
              <Box title="offsite" innerClass="nav">
                <a href={links.github} target="_blank" rel="noreferrer">github</a>
                <a href={links.linkedin} target="_blank" rel="noreferrer">linkedin</a>
              </Box>
              </nav>
              {hasPlayer && <aside className="lrest" aria-label="now playing">
              <Box title="now playing"><NowPlaying /></Box>
              {home && <Calendar />}
              </aside>}
            </div>

            <main id="main" style={{ flex: 1, minWidth: 0 }}>{children}</main>

            {withMe && <aside className="rcol" aria-label="about seven" style={{ width: 180, flex: 'none' }}>
              <Box title="profile" innerStyle={{ textAlign: 'center' }}>
                <div className="ruffle"><div className="pat"><img src="/img/portrait-scrunchie.png" alt="Seven's drawing of herself: long brown and black twists half up in a bun with a white scrunchie, glasses, rosy cheeks and berry lipstick" /></div></div>
                <b className="jp myname">seven</b>
                <div className="pdesc" style={{ fontSize: 10, lineHeight: 1.45, textAlign: 'left' }}>i&apos;m ann but i also go by my favorite number. webmaster of this site. madeline cookie enjoyer</div>
                <div className="pfacts">
                  <b>now</b>MSCS candidate
                  <b>work</b>AI Software Engineer @ MITRE
                  <b>into</b>ml security, mlops, human centered design, drawing, color theory, anime, creative coding, kaomoji, cute everything, food
                </div>
                <div className="feel">
                  <b className="jp feel-t" style={{ fontWeight: 400 }}>seven is feeling...</b><Mood dark={dark} />
                </div>
              </Box>
              {home && <ColorOfTheDay />}
            </aside>}
          </div>

          {withMe && <div className="shelf-row">
            <Box title="blinkies"><Blinkies /></Box>
            <Peek name="sheep" width="230" height="20"><Visitors /></Peek>
          </div>}

          <footer className="foot">
            <div className="friends">
              <img src="/img/miffy-lamp.png" alt="Miffy speaker in a pink dress, next to its box" width="44" />
              <img src="/img/korilakkuma.png" alt="Korilakkuma" width="44" />
              <img src="/img/punchy.png" alt="Punchy from Animal Crossing" width="34" />
              <img src="/img/bob.png" alt="Bob from Animal Crossing" width="40" />
              <img className="px" src="/toro_gifs/bits-8bits.gif" alt="pixel Toro" width="30" height="30" />
            </div>
            <span className="muted">© 2026 svn7svn, drawings by me<br />pixel bits from <a href="https://artwork.neocities.org/" target="_blank" rel="noreferrer">artwork</a> and <a href="https://www.sweetcharm.net/" target="_blank" rel="noreferrer">sweetcharm</a><br />the cat is <a href="https://en.wikipedia.org/wiki/Neko_(software)" target="_blank" rel="noreferrer">neko</a> by kenji gotoh<br />sounds made with <a href="https://github.com/AnaArsonist/ruido" target="_blank" rel="noreferrer">ruido</a></span>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default RoomLayout

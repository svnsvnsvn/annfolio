import { NavLink, Link } from 'react-router-dom'
import { useTheme } from '../../context/hooks'
import { characters, links, feeling, hasNewNote } from '../../data/site'
import Box from './Box'
import NowPlaying from './NowPlaying'
import Calendar from './Calendar'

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
  const nav = (to, label, extra) => (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>{label}{extra}</NavLink>
  )

  return (
    <div className={dark ? 'room dark' : 'room'}>
      <div className="bg">
        <div className="page">
          <div className="ban">
            <div style={{ position: 'absolute', left: 24, top: 22 }}>
              <Link to="/" style={{ textDecoration: 'none' }} aria-label="svn7svn home"><Logo /></Link>
              <div className="jp tip" data-tip="seven's homepage" style={{ display: 'inline-block', fontSize: 15, color: '#B4537A', margin: '6px 0 0 3px' }}>セブンのホームページ</div>
            </div>
          </div>
          <div className="strip">
            <div className="modes">
              view: <button className="lk" onClick={toggleTheme}>{dark ? 'day mode' : 'night mode'}</button>
              &nbsp;&nbsp; <button className="lk" onClick={toggleMode}>simple mode</button>
            </div>
          </div>

          <div style={{ background: '#4A3340', color: '#FFF6F8', overflow: 'hidden', height: 19, lineHeight: '19px', fontSize: 11 }}>
            <div className="mq pxf">{marquee}{marquee}</div>
          </div>

          <div className="cols" style={{ display: 'flex', gap: 10, padding: '12px 12px 0', alignItems: 'flex-start' }}>
            <div style={{ width: 170, flex: 'none' }}>
              <Box title="sitely" innerClass="nav">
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
              <Box title="now playing"><NowPlaying /></Box>
              <div className="sprites">
                <img src="/img/punchy.png" alt="Punchy from Animal Crossing" style={{ width: 34 }} />
                <img src="/img/bob.png" alt="Bob from Animal Crossing" style={{ width: 40 }} />
              </div>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>{children}</div>

            <div style={{ width: 180, flex: 'none' }}>
              <Box title="profile" innerStyle={{ textAlign: 'center' }}>
                <div className="pat"><img src="/img/portrait-scrunchie.png" alt="Seven's scrunchie self-portrait" style={{ width: 146, display: 'block', margin: '0 auto' }} /></div>
                <span className="pill"><span>seven</span></span>
                <div style={{ fontSize: 10, lineHeight: 1.45, textAlign: 'left' }}>webmaster of this site. madeline cookie enjoyer</div>
                <div className="pfacts">
                  <b>now</b>MSCS candidate
                  <b>work</b>AI Software Engineer @ MITRE
                  <b>into</b>ml security, mlops, security, human centered design, drawing, color theory, anime, creative coding, kaomoji, cute everything, food
                </div>
                <div className="feel" style={{ marginTop: 6, border: '1px dashed #E795AB', background: '#FFF6F8', padding: '3px 5px', textAlign: 'left', fontSize: 10 }}>
                  <b className="jp" style={{ fontWeight: 400, color: '#B4537A' }}>seven is feeling...</b><br />{feeling.mood} {feeling.face}{feeling.since && <span className="sm" style={{ float: 'right' }}>as of {feeling.since}</span>}
                </div>
              </Box>
              <Box title="visitors" innerStyle={{ textAlign: 'center' }}>
                <div className="today" style={{ marginBottom: 4 }}><span>TODAY <b>12</b></span><span>TOTAL <b>7777</b></span></div>
                {'007777'.split('').map((d, i) => <span key={i} className="dig">{d}</span>)}
                <div className="muted" style={{ fontSize: 10, color: '#7A6B5B', marginTop: 3 }}>thank you for visiting</div>
              </Box>
              <Calendar />
              <Box title="favorite characters">
                <div className="chars">
                  {characters.map((c) => (
                    <figure key={c.name}><img className="pic" src={c.img} alt={c.alt} /><figcaption>{c.name}</figcaption></figure>
                  ))}
                </div>
              </Box>
              <div className="sprites">
                <img src="/img/miffy-lamp.png" alt="Miffy lamp" style={{ width: 44 }} />
                <img src="/img/korilakkuma.png" alt="Korilakkuma" style={{ width: 44 }} />
              </div>
            </div>
          </div>

          <div className="foot" style={{ margin: '4px 12px 0', padding: '8px 0 12px', borderTop: '1px dashed #E795AB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: '#7A6B5B' }}>
            <span className="muted">© 2026 svn7svn ・ drawings by me</span>
            <img className="px" src="/toro_gifs/bits-8bits.gif" alt="pixel Toro" style={{ width: 30, height: 30 }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoomLayout

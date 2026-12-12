import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../context/hooks'
import { links } from '../../data/site'
import spotifyService from '../../services/spotifyService'

const sparkles = [
  ['p', '7%', '9%', '0s'], ['y s', '18%', '34%', '-2s'], ['b', '9%', '68%', '-4s'], ['p s', '24%', '88%', '-1s'],
  ['b s', '84%', '12%', '-3s'], ['p', '91%', '41%', '-5s'], ['y', '79%', '63%', '-1.5s'], ['b s', '93%', '86%', '-3.5s']
]

// A one-line "listening to" note for the footer; hidden when nothing comes back
function Listening() {
  const [track, setTrack] = useState(null)

  useEffect(() => {
    let alive = true
    const load = async () => {
      const t = await spotifyService.getCurrentTrack()
      if (alive) setTrack(t)
    }
    load()
    const id = setInterval(load, 30000)
    return () => { alive = false; clearInterval(id) }
  }, [])

  if (!track) return null
  const text = `♪ ${track.isPlaying ? 'listening to' : 'last played'} ${track.name} by ${track.artist}`
  return (
    <span className="mn-sub">
      {track.spotifyUrl ? <a href={track.spotifyUrl} target="_blank" rel="noreferrer">{text}</a> : text}
    </span>
  )
}

// Simple mode: the plain one-pager look
function SimpleLayout({ children }) {
  const { theme, toggleTheme, toggleMode } = useTheme()
  const dark = theme === 'dark'
  return (
    <div className={dark ? 'mn dark' : 'mn'}>
      <div className="spk" aria-hidden="true">
        {sparkles.map(([c, l, t, d], i) => <i key={i} className={c} style={{ left: l, top: t, animationDelay: d }} />)}
      </div>
      <div className="wrap">
        <header style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none' }}>
              <img src="/img/portrait-bow.png" alt="Seven's self-portrait with a pink bow" style={{ width: 60, height: 'auto' }} />
              <h1>ann ubaka</h1>
            </Link>
            <span style={{ display: 'flex', gap: 14 }}>
              <button className="lk" onClick={toggleTheme}>{dark ? 'day' : 'night'}</button>
              <button className="lk" onClick={toggleMode}>cute mode</button>
            </span>
          </div>
          <nav aria-label="Sections">
            <Link to="/#work">work</Link><Link to="/#research">research</Link><Link to="/#projects">projects</Link><Link to="/#notes">notes</Link><Link to="/contact">let&apos;s connect</Link>
          </nav>
        </header>
        {children}
        <footer>
          <a href={links.github} target="_blank" rel="noreferrer">github</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">linkedin</a>
          <Link to="/contact">let&apos;s connect</Link>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Listening />
            <span className="mn-sub">drawings by me</span>
          </span>
        </footer>
      </div>
    </div>
  )
}

export default SimpleLayout

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/hooks'
import { onShelf, outLoud, shelves, spots } from '../../data/shelf'
import { setSound, sound, soundIsOn } from '../../sounds'
import { cartridge, songs } from '../../data/songs'
import { playSong } from '../../dsSong'
import Kao from './Kao'
import { Arrow, Art, Gif, Hearts, Pix } from './ShelfBits'

const ring = shelves.map(([name]) => name)
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const moves = { up: 'up, one row', down: 'down, one row', left: 'left, the cartridge before', right: 'right, the next cartridge' }

// the top screen when nothing's picked: a little room, and what time it is
function Room({ onLamp, onTv, other }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 5000)
    return () => clearInterval(tick)
  }, [])
  return (
    <div className="ds-room">
      <span className="ds-window" aria-hidden="true" />
      <span className="ds-rug" aria-hidden="true" />
      <span className="ds-it it-cactus"><Gif name="cactus" /></span>
      <span className="ds-it it-dresser"><Gif name="dresser" /></span>
      <span className="ds-it it-phone"><Gif name="phone" /></span>
      <span className="ds-dark" aria-hidden="true" />
      <button className="ds-it it-tv" onClick={onTv} aria-label="the tv, pick something for me"><Gif name="tv" /></button>
      <button className="ds-it it-lamp" onClick={onLamp} aria-label={`the lamp, switch to ${other}`}><Gif name="lamp" /></button>
      <span className="ds-clock s-cut">
        <b>{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()}</b>
        {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toLowerCase()}
      </span>
    </div>
  )
}

// the words get typed out like someone in a game is telling you. tap to skip.
function Talk({ words }) {
  const letters = [...words]
  const [n, setN] = useState(() => (still() ? letters.length : 0))
  const box = useRef(null)
  const talking = n < letters.length
  useEffect(() => {
    if (!talking) return
    const t = setTimeout(() => setN(n + 1), 28)
    if (box.current) box.current.scrollTop = box.current.scrollHeight
    return () => clearTimeout(t)
  }, [n, talking])
  return (
    <p className={talking ? 'ds-talk s-cut on' : 'ds-talk s-cut'} ref={box} onClick={() => setN(letters.length)}>
      <span aria-hidden="true">{letters.slice(0, n).join('')}</span><span className="s-hush">{words}</span>
    </p>
  )
}

function Card({ t }) {
  if (t.by) {
    return (
      <div className="ds-card quiet">
        <div className="ds-shot s-cut kind-music"><Art thing={t} /></div>
        <div className="ds-facts">
          <h2>{t.name}</h2>
          <span className="ds-where">by {t.by}</span>
        </div>
      </div>
    )
  }
  return (
    <div className={t.why ? 'ds-card' : 'ds-card quiet'}>
      <div className={`ds-shot s-cut kind-${t.kind}`}><Art thing={t} /></div>
      <div className="ds-facts">
        <h2>{t.name}</h2>
        <span className="ds-where">{t.kind}, {spots[t.spot]}</span>
        <Hearts n={t.hearts} />
      </div>
      {t.why && <Talk words={t.why} />}
    </div>
  )
}

// A ds that works, pink by day and yellow at night. Pick a cartridge on the bottom screen, read about it on the top one.
// `things` is null while they load.
function Ds({ things, broken, retry }) {
  const { toggleTheme, theme } = useTheme()
  const navigate = useNavigate()
  const [shelf, setShelf] = useState('all')
  const [picked, setPicked] = useState(null)
  const [on, setOn] = useState(true)
  const [tilt, setTilt] = useState('')
  const [turned, setTurned] = useState(false)   // the last thing that happened was a new shelf
  const menu = useRef(null)
  const top = useRef(null)

  // the music cartridge hides at the end of the first shelf
  const [song, setSong] = useState(0)
  useEffect(() => (on ? playSong(songs[song].file) : undefined), [on, song])

  const list = onShelf(things || [], shelf)
  if (things && shelf === 'all') list.push(cartridge(song))
  const at = list.findIndex((t) => t.id === picked)

  // the picked cartridge stays in view
  useEffect(() => {
    const m = menu.current
    const b = m?.querySelector('[aria-pressed=true]')
    if (!b) return
    const [mr, br] = [m.getBoundingClientRect(), b.getBoundingClientRect()]
    if (br.top < mr.top + 8) m.scrollTop -= mr.top - br.top + 10
    if (br.bottom > mr.bottom - 8) m.scrollTop += br.bottom - mr.bottom + 10
  }, [picked, shelf])

  const pick = (k, noise = 'cartIn') => {
    if (!list[k]) return sound('bump')
    setPicked(list[k].id)
    setTurned(false)
    sound(noise)
    // the tv goes away once it picks something, so keyboards follow it to the cartridge
    if ([menu, top].some((s) => s.current?.contains(document.activeElement))) menu.current.children[k]?.focus({ preventScroll: true })
  }
  const wake = () => {
    setOn(true)
    sound('dsOn')
  }
  const awake = (fn) => () => (on ? fn() : wake())
  const home = () => {
    if (picked) sound('cartOut')
    setPicked(null)
  }
  const turn = (d) => {
    setShelf(ring[(ring.indexOf(shelf) + d + ring.length) % ring.length])
    setTurned(true)
    if (menu.current) menu.current.scrollTop = 0
    sound('flip')
  }
  // tapping the music cartridge plays it, and tapping again skips to the next song
  const tapMusic = (k) => {
    if (!soundIsOn()) setSound(true)
    else if (k === at) setSong((song + 1) % songs.length)
    pick(k)
  }
  const surprise = () => {
    const many = list.filter((t) => !t.by).length
    if (!many) return
    let k = Math.floor(Math.random() * many)
    if (k === at) k = (k + 1) % many
    pick(k, 'tv')
  }
  const other = theme === 'dark' ? 'day' : 'night'
  const lamp = () => {
    sound(theme === 'dark' ? 'lampOn' : 'lampOff')
    toggleTheme()
  }
  const step = (dir) => {
    setTilt(dir)
    setTimeout(() => setTilt(''), 130)
    if (!on) return wake()
    if (at < 0) return pick(0)
    const wide = getComputedStyle(menu.current).gridTemplateColumns.split(' ').length
    pick(at + { up: -wide, down: wide, left: -1, right: 1 }[dir])
  }
  const power = () => {
    if (!on) return wake()
    setOn(false)
    setPicked(null)
    sound('dsOff')
  }
  const onKeyDown = (e) => {
    const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]
    if (dir) { e.preventDefault(); step(dir) }
    if (e.key === 'Escape') home()
  }
  const key = (where, label, fn, print) => (
    <button className={`ds-key k-${where}`} aria-label={label} onClick={fn}><i />{print && <b>{print}</b>}</button>
  )
  const asleep = on ? {} : { inert: '' }

  // what screen readers hear when something on the ds changes. the clock stays out of it, or it'd talk every minute
  const t = list[at]
  const count = `${list.length} ${list.length === 1 ? 'thing' : 'things'}`
  const says = !on ? 'the ds is off'
    : t && !turned ? (t.by ? `${t.name}, by ${t.by}` : outLoud(t))
      : things ? `${shelves[ring.indexOf(shelf)][1]} shelf, ${count}` : ''

  return (
    <div className="ds-fit">
      <div className={on ? 'ds' : 'ds off'} role="group" aria-label="a ds with my shelves on it" onKeyDown={onKeyDown}>
        <p className="s-hush" role="status">{says}</p>
        <div className="ds-scr ds-top" ref={top} {...asleep}>
          {at < 0 ? <Room onLamp={lamp} onTv={surprise} other={other} /> : <Card key={picked} t={list[at]} />}
        </div>
        <div className="ds-scr ds-low" {...asleep}>
          <div className="ds-shelf">
            <button aria-label="previous shelf" onClick={() => turn(-1)}><Arrow left /></button>
            <span><Pix name={shelf} />{shelves[ring.indexOf(shelf)][1]}</span>
            <button aria-label="next shelf" onClick={() => turn(1)}><Arrow /></button>
          </div>
          <div className="ds-menu" ref={menu}>
            {list.map((t, k) => (
              <button className="ds-ic" key={t.id} aria-label={t.by ? `music, ${t.name}` : t.name} aria-pressed={k === at} onClick={() => (t.by ? tapMusic(k) : pick(k))}>
                <span className={`cart kind-${t.kind}`}><Art thing={t} /></span>
              </button>
            ))}
            {!list.length && <p className="ds-none">
              {broken ? <>couldn&apos;t load my shelves<br /><button className="lk" onClick={retry}>try again</button></> : !things ? 'loading' : shelf === 'all' ? <>still stocking my shelves<br /><Kao>(・ω・)</Kao></> : 'nothing on this shelf yet'}
            </p>}
          </div>
        </div>
        <div className={`ds-pad ${tilt}`}><i />
          {['up', 'down', 'left', 'right'].map((dir) => <button key={dir} className={`d-${dir}`} aria-label={moves[dir]} onClick={() => step(dir)} />)}
        </div>
        {key('top', 'X, pick something for me', awake(surprise), 'X')}
        {key('right', 'A, next shelf', awake(() => turn(1)), 'A')}
        {key('left', 'Y, previous shelf', awake(() => turn(-1)), 'Y')}
        {key('bottom', 'B, back to the clock', awake(home), 'B')}
        {key('start', 'start, turn it on or off', power, 'START')}
        {key('select', `select, switch to ${other}`, lamp, 'SELECT')}
        {/* the camera in the hinge is my way in. it's locked, so finding it is fine. */}
        <button className="ds-key k-mine" tabIndex={-1} aria-hidden="true" onClick={() => navigate('/desk')} />
      </div>
    </div>
  )
}

export default Ds

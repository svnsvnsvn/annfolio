import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { startAuthentication, startRegistration } from '@simplewebauthn/browser'
import Box from '../../components/room/Box'
import { Art, Gif, Heart, Hearts, Pix } from '../../components/room/ShelfBits'
import { kinds, middle, picOf, quarters, spots } from '../../data/shelf'
import { ask, shrink } from '../../deskService'
import DeskBlog from './DeskBlog'
import '../../styles/desk.css'

const blank = { name: '', kind: 'movies', spot: 'done', hearts: 0, why: '', hidden: false, pic: '', preview: '' }

// closing the Face ID window isn't an error
const oops = (e) => (e.name === 'NotAllowedError' ? "that got closed before it finished. try again whenever." : e.name === 'InvalidStateError' ? 'this one already has a key' : e.message)

// if I get signed out halfway through writing, the page waits here until I'm back in
let kept = null

const Lock = () => (
  <svg viewBox="0 0 15 18" shapeRendering="crispEdges" aria-hidden="true">
    <path className="l-bar" d="M5 0h5v1h1v1h1v5h-2V3H9V2H6v1H5v4H3V2h1V1h1z" />
    <path className="l-edge" d="M2 6h4v1h3V6h4v1h1v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H6v-1H5v-1H4v-1H3v-1H2v-1H1v-1H0V8h1V7h1z" />
    <path className="l-in" d="M2 7h4v1h3V7h4v1h1v4h-1v1h-1v1h-1v1h-1v1H9v1H6v-1H5v-1H4v-1H3v-1H2v-1H1V8h1z" />
    <path className="l-shine" d="M3 8h2v1H3v2H2V9h1z" />
    <path className="l-hole" d="M7 9h1v1h1v2H8v3H7v-3H6v-2h1z" />
  </svg>
)

/* closed: my dresser, with a lock on it */
function Closed({ first, onIn }) {
  const [say, setSay] = useState(() => (kept ? 'you got signed out. what you wrote is still here, so unlock it to keep going.' : ''))
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState('')

  const go = async (e) => {
    e?.preventDefault()
    setBusy(true)
    setSay('')
    try {
      if (first) {
        const { options } = await ask('cut', { code: code.trim() })
        await ask('keep', { answer: await startRegistration({ optionsJSON: options }) })
      } else {
        const { options } = await ask('knock')
        await ask('enter', { answer: await startAuthentication({ optionsJSON: options }) })
      }
      onIn()
    } catch (err) {
      setSay(oops(err))
      setBusy(false)
    }
  }

  return (
    <form className={busy ? 'locked busy' : 'locked'} onSubmit={go}>
      <div className="l-room">
        <div className="ds-room">
          <span className="ds-window" aria-hidden="true" /><span className="ds-rug" aria-hidden="true" />
          <span className="ds-it it-cactus"><Gif name="cactus" /></span>
          <span className="ds-it it-dresser"><Gif name="dresser" /></span>
          <span className="ds-it it-toaster"><Gif name="toaster" /></span>
          <span className="ds-dark" aria-hidden="true" />
          <span className="ds-it it-lamp"><Gif name="lamp" /></span>
          <button className="ds-it l-lock" disabled={busy} tabIndex={-1} aria-hidden="true"><Lock /></button>
        </div>
      </div>
      {first && <label className="f">your setup code, just this once
        <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" required />
      </label>}
      <button className="d-go" disabled={busy}>{busy ? 'checking' : first ? 'make my key' : 'unlock'}</button>
      <p className="d-say" role="status">{say}</p>
    </form>
  )
}

function Choice({ label, options, value, onPick }) {
  return (
    <div className="f" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="d-seg">{options.map(([k, text, pix]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onPick(k)}>{pix && <Pix name={pix} />}{text}</button>)}</div>
    </div>
  )
}

// tapping a heart fills up to it. tapping the last one again takes a quarter off until it's empty.
const tapped = (hearts, n) => (hearts > n - 1 && hearts <= n ? hearts - 0.25 : n)

// the cartridge. once it has a picture you can drag it around in there, or get closer.
function Picture({ t, onFile, onPose }) {
  const from = useRef(null)
  const choose = <input type="file" accept="image/*" aria-label="picture" onChange={(e) => { onFile(e.target.files[0]); e.target.value = '' }} />

  if (!picOf(t)) return (
    <div className="d-pic">
      <label className={`cart kind-${t.kind}`}><Art thing={t} />{choose}</label>
      <p>tap to add a picture. without one it wears fabric.</p>
    </div>
  )

  const zoom = t.look?.zoom || 1
  // the picture follows your finger, and stops when it runs out of picture
  const nudge = (frame, dx, dy) => {
    const img = frame.querySelector('img')
    if (!img.naturalWidth) return
    const { clientWidth: w, clientHeight: h } = img.parentElement
    onPose((was) => {
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight) * was.zoom
      const slide = (at, by, spare) => (spare < 1 ? at : Math.min(100, Math.max(0, at - (by / spare) * 100)))
      return { x: slide(was.x, dx, img.naturalWidth * k - w), y: slide(was.y, dy, img.naturalHeight * k - h) }
    })
  }
  const drag = (e) => {
    if (!from.current) return
    nudge(e.currentTarget, e.clientX - from.current[0], e.clientY - from.current[1])
    from.current = [e.clientX, e.clientY]
  }
  const drop = () => { from.current = null }
  const arrows = (e) => {
    const by = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]
    if (!by) return
    e.preventDefault()
    nudge(e.currentTarget, ...by)
  }

  return (
    <div className="d-pic has">
      <div className={`cart kind-${t.kind}`} role="group" tabIndex={0} aria-label="the picture, arrow keys move it" onKeyDown={arrows}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX, e.clientY] }} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
        <Art thing={t} />
      </div>
      <div className="d-pose">
        <p>drag the picture to move it</p>
        <label><span>zoom</span><input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(e) => { const z = Number(e.target.value); onPose(() => ({ zoom: z })) }} /></label>
        <label className="d-swap">change picture{choose}</label>
      </div>
    </div>
  )
}

/* for putting one thing in */
function Write({ start, onSaved, onStop, onLocked }) {
  const [t, setT] = useState(start)
  const [say, setSay] = useState('')
  const [busy, setBusy] = useState(false)
  const name = useRef(null)
  const set = (more) => setT((was) => ({ ...was, ...more }))

  const picture = async (file) => {
    if (!file?.type.startsWith('image/')) return
    try {
      set({ preview: await shrink(file), look: null })
      setSay('')
    } catch {
      setSay("that picture didn't open. try a jpg or png.")
    }
  }
  const save = async (e) => {
    e.preventDefault()
    if (!t.name.trim()) {
      setSay('it needs a name first')
      name.current.focus()
      return
    }
    setBusy(true)
    setSay('saving')
    try {
      const { preview, ...thing } = t
      const { things, saved } = await ask('save', { thing, picture: preview ? preview.split(',')[1] : undefined })
      onSaved(things, saved)
    } catch (err) {
      if (err.status === 401) {
        kept = t
        return onLocked()
      }
      setBusy(false)
      setSay(err.message)
    }
  }

  return (
    <form className="d-write" onSubmit={save} onPaste={(e) => { const f = e.clipboardData.files[0]; if (f) { e.preventDefault(); picture(f) } }}
      onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); picture(e.dataTransfer.files[0]) }}>
      <Picture t={t} onFile={picture} onPose={(change) => setT((was) => ({ ...was, look: { ...middle, ...was.look, ...change(was.look || middle) } }))} />
      <div className="d-fields">
        <label className="f"><span>what is it</span><input type="text" ref={name} value={t.name} maxLength={80} autoComplete="off" onChange={(e) => set({ name: e.target.value })} /></label>
        <Choice label="what kind" options={kinds.map((k) => [k, k, k])} value={t.kind} onPick={(kind) => set({ kind })} />
        <Choice label="where are you with it" options={Object.entries(spots)} value={t.spot} onPick={(spot) => set({ spot })} />
        <div className="f" role="group" aria-label="hearts"><span>hearts, only if you want. tap again for less</span>
          <div className="d-hearts">
            {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-label={n === 1 ? '1 heart' : `${n} hearts`} onClick={() => set({ hearts: tapped(t.hearts, n) })}><Heart full={quarters(t.hearts, n)} /></button>)}
            <output aria-label="hearts so far">{t.hearts || ''}</output>
          </div>
        </div>
        <label className="f"><span>why, only if you feel like it</span><textarea value={t.why} maxLength={600} rows={4} onChange={(e) => set({ why: e.target.value })} /></label>
        <label className="d-hide"><input type="checkbox" checked={t.hidden} onChange={(e) => set({ hidden: e.target.checked })} />keep it hidden for now</label>
        <div className="d-act"><button className="d-go" disabled={busy}>{t.id ? 'save it' : t.hidden ? 'keep it' : 'put it up'}</button>
          {t.id && <button type="button" className="lk" onClick={onStop}>never mind</button>}</div>
        <p className="d-say" role="status">{say}</p>
      </div>
    </form>
  )
}

function Row({ t, onEdit, onRemove }) {
  const [sure, setSure] = useState(false)
  return (
    <li>
      <button className="d-row" onClick={onEdit}>
        <span className="d-tiny"><Art thing={{ ...t, name: ' ' }} /></span>
        <span><b>{t.name}</b>{t.kind}, {spots[t.spot]}{t.hidden && ', hidden'}</span>
        <Hearts n={t.hearts} />
      </button>
      <button className="lk" aria-label={sure ? `really take down ${t.name}` : `take down ${t.name}`} onBlur={() => setSure(false)} onClick={() => (sure ? onRemove() : setSure(true))}>{sure ? 'for real?' : 'take down'}</button>
    </li>
  )
}

/* open: what's in the drawer */
function Open({ onLocked }) {
  const [things, setThings] = useState(null)
  const [tab, setTab] = useState('new')
  const [editing, setEditing] = useState(() => kept || blank)
  const [fresh, setFresh] = useState(0)   // a new page every time something's saved
  const [say, setSay] = useState('')
  const top = useRef(null)

  const failed = (err) => (err.status === 401 ? onLocked() : setSay(oops(err)))
  const load = () => { kept = null; setSay(''); ask('list').then((d) => setThings(d.things)).catch(failed) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [])

  const turnTo = (page, t = blank) => {
    setTab(page)
    setEditing(t)
    setFresh((n) => n + 1)
    top.current?.scrollIntoView({ block: 'nearest' })
  }
  const saved = (all, t) => {
    setThings(all)
    setSay(t.hidden ? `${t.name} is in here, just for you (˘ᵕ˘)` : `${t.name} is up! give the ds a few seconds (˶ᵔᵕᵔ˶)`)
    turnTo(editing.id ? 'all' : 'new')
  }
  const remove = async (t) => {
    try {
      setThings((await ask('remove', { id: t.id })).things)
      setSay(`took down ${t.name}`)
    } catch (err) { failed(err) }
  }
  const another = async () => {
    try {
      const { options } = await ask('cut')
      await ask('keep', { answer: await startRegistration({ optionsJSON: options }) })
      setSay('this one has a key now too')
    } catch (err) { failed(err) }
  }
  const leave = () => ask('leave').then(onLocked).catch(failed)

  const count = things?.length || 0
  return (
    <div className="drawer" ref={top}>
      <div className="d-tabs" role="group" aria-label="pages">
        <button aria-pressed={tab === 'new'} onClick={() => { setSay(''); turnTo('new') }}>{editing.id ? 'changing it' : 'something new'}</button>
        <button aria-pressed={tab === 'all'} onClick={() => { setSay(''); turnTo('all') }}>what&apos;s up{count > 0 && ` (${count})`}</button>
        <button aria-pressed={tab === 'blog'} onClick={() => { setSay(''); turnTo('blog') }}>blog</button>
        <button aria-pressed={tab === 'keys'} onClick={() => { setSay(''); turnTo('keys') }}>lock &amp; keys</button>
      </div>
      <div className="d-paper">
        {tab !== 'blog' && <p className="d-say" role="status">{say}{things === null && say && <> <button className="lk" onClick={load}>try again</button></>}</p>}
        {tab === 'blog' && <DeskBlog onLocked={onLocked} />}
        {tab === 'new' && <Write key={fresh} start={editing} onSaved={saved} onStop={() => turnTo('all')} onLocked={onLocked} />}
        {tab === 'all' && (count ? <ul className="d-list">{[...things].sort((a, b) => b.at - a.at).map((t) => <Row key={t.id} t={t} onEdit={() => { setSay(''); turnTo('new', { ...blank, ...t }) }} onRemove={() => remove(t)} />)}</ul>
          : <p>{things ? 'nothing yet. the first thing you put up shows here and on the ds.' : say ? '' : 'loading'}</p>)}
        {tab === 'keys' && <div className="d-keys">
          <p>your face or fingerprint is the key. to use this page on another phone or computer that doesn&apos;t share your passwords, sign in there with your phone first, then add a key.</p>
          <button className="d-go" onClick={another}>add a key here</button>
          <button className="d-go plain" onClick={leave}>lock it up</button>
        </div>}
      </div>
    </div>
  )
}

function Desk() {
  const [state, setState] = useState(null)
  const [say, setSay] = useState('')
  const check = () => { setSay(''); ask('status').then(setState).catch((e) => setSay(e.message)) }
  useEffect(check, [])

  return (
    <Box level={1} title="my drawer" innerClass="desk">
      {say && <p role="alert">{say} <button className="lk" onClick={check}>try again</button></p>}
      {state && !state.ready && <p>this page isn&apos;t set up yet. <Link to="/life">go look at the ds instead</Link></p>}
      {state?.ready && !state.me && <Closed first={state.first} onIn={() => setState({ ...state, me: true, first: false })} />}
      {state?.ready && state.me && <Open onLocked={() => setState({ ...state, me: false })} />}
    </Box>
  )
}

export default Desk

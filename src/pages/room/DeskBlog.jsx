import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PostWords from '../../components/PostWords'
import Looks from '../../components/Looks'
import { ask, shrink } from '../../deskService'
import { dropHere, isEmpty, keepHere, newKey, send, sendWaiting, throwOut } from '../../halfWritten'
import { allTags, dotted, forgetPosts, postPic } from '../../posts'

const today = () => new Date().toLocaleDateString('en-CA')
const blank = () => ({ title: '', words: '', date: today(), alt: '', tags: '', hidden: false, pic: '', preview: '' })
const fromPost = (p) => ({ ...blank(), ...p, tags: (p.tags || []).join(', ') })
const split = (tags) => tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)

// something you press twice when it can't be undone
function Sure({ children, onYes }) {
  const [sure, setSure] = useState(false)
  return <button type="button" className="lk" onBlur={() => setSure(false)} onClick={() => (sure ? onYes() : setSure(true))}>{sure ? 'for real?' : children}</button>
}

// a page that grows with what's on it
function Grow({ value, inner, ...more }) {
  return <div className="w-grow" data-words={`${value} `}><textarea ref={inner} value={value} rows={1} {...more} /></div>
}

// I write right on the page, the way it looks on the blog.
// half is { key, at, p } when I'm picking something back up
function Write({ start, half, note, used, fresh, leave, onKept, onSaved, onTossed, onDelete, onLocked }) {
  const [p, setP] = useState(start)
  const [kept, setKept] = useState('')
  const [spot] = useState(() => ({ key: half?.key || newKey(), at: half?.at, wait: 0, going: null, latest: null, now: start }))
  const [say, setSay] = useState(note || '')
  const [busy, setBusy] = useState(false)
  const [look, setLook] = useState(false)
  const title = useRef(null)
  const words = useRef(null)
  useEffect(() => { if (fresh) title.current.focus() }, [fresh])
  // one at a time, and always the newest words
  const sendUp = () => {
    clearTimeout(spot.wait)
    spot.going ||= (async () => {
      try {
        while (spot.latest) {
          const now = spot.latest
          spot.latest = null
          try {
            if (isEmpty(now)) {
              if (spot.at) await throwOut(spot.key)
              spot.at = undefined
              dropHere(spot.key)
              setKept('')
              onKept(spot.key, null)
              continue
            }
            const { key, at, copied } = await send(spot.key, now, spot.at)
            if (copied) dropHere(spot.key)
            onKept(key, { key, at, p: now }, spot.key)
            Object.assign(spot, { key, at })
            if (spot.latest) continue
            dropHere(key)
            setKept(copied ? 'you were writing this somewhere else too, so this is its own copy now' : 'kept. you can finish it anywhere')
          } catch (err) {
            spot.latest ||= now
            keepHere(spot.key, spot.latest, spot.at)
            setKept(err.status === 401 ? 'only kept here until you unlock the drawer again' : "only kept here for now. it'll try again when you type")
            break
          }
        }
      } finally { spot.going = null }
    })()
    return spot.going
  }
  const set = (more) => {
    const now = { ...spot.now, ...more }
    setP(now)
    setSay('')
    spot.now = spot.latest = now
    keepHere(spot.key, now, spot.at)
    clearTimeout(spot.wait)
    spot.wait = setTimeout(sendUp, 1200)
  }
  // switching apps or closing the page sends it right away
  useEffect(() => {
    const away = () => { if (document.visibilityState === 'hidden' && spot.latest) sendUp() }
    document.addEventListener('visibilitychange', away)
    return () => { document.removeEventListener('visibilitychange', away); clearTimeout(spot.wait); if (spot.latest) sendUp() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { leave.current = () => { clearTimeout(spot.wait); return sendUp() }; return () => { leave.current = null } })
  const toss = async () => {
    clearTimeout(spot.wait)
    spot.latest = null
    await spot.going
    dropHere(spot.key)
    if (spot.at) await throwOut(spot.key).catch(() => {})
    onTossed(spot.key)
  }
  const picture = async (file) => {
    if (!file?.type.startsWith('image/')) return
    try {
      set({ preview: await shrink(file) })
      setSay('')
    } catch {
      setSay("that picture didn't open. try a jpg or png.")
    }
  }
  const save = async (hidden) => {
    setLook(false)
    if (!p.title.trim()) { setSay('it needs a title first'); title.current.focus(); return }
    if (!p.words.trim() && !hidden) { setSay("there's nothing written yet"); words.current.focus(); return }
    setBusy(true)
    setSay('saving')
    try {
      clearTimeout(spot.wait)
      await spot.going
      const { preview, ...post } = { ...p, hidden }
      const { posts, saved } = await ask('post', { post: { ...post, tags: split(p.tags) }, picture: preview ? preview.split(',')[1] : undefined, noPicture: !preview && !p.pic, half: spot.key })
      spot.latest = null
      dropHere(spot.key)
      forgetPosts()
      onSaved(posts, saved, spot.key)
    } catch (err) {
      if (err.status === 401) return onLocked()
      setBusy(false)
      setSay(err.message)
    }
  }
  const src = postPic(p)
  const mine = split(p.tags)
  const more = used.filter((t) => !mine.includes(t))
  const up = Boolean(start.id) && !start.hidden
  const changed = spot.at || p !== start

  return (
    <form className="w-page" onSubmit={(e) => { e.preventDefault(); save(false) }} onPaste={(e) => { const f = e.clipboardData.files[0]; if (f) { e.preventDefault(); picture(f) } }}
      onDragOver={(e) => e.preventDefault()} onDrop={(e) => { if (e.dataTransfer.files[0]) { e.preventDefault(); picture(e.dataTransfer.files[0]) } }}>
      <div className="w-title"><Grow inner={title} value={p.title} maxLength={120} placeholder="title" aria-label="title"
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); words.current.focus() } }} onChange={(e) => set({ title: e.target.value.replace(/\n/g, ' ') })} /></div>
      {src && <figure className="w-pic"><img src={src} alt="" />
        <input type="text" value={p.alt} maxLength={300} autoComplete="off" placeholder="what's in it, for people who can't see it" aria-label="what's in the picture, for people who can't see it" onChange={(e) => set({ alt: e.target.value })} /></figure>}
      {look && <PostWords words={p.words} />}
      {!look && <Looks page={words} onWords={(w) => set({ words: w })} />}
      <div className="w-words" hidden={look}><Grow inner={words} value={p.words} maxLength={40000} placeholder="start anywhere" aria-label="the post. an empty line starts a new paragraph" onChange={(e) => set({ words: e.target.value })} /></div>

      <div className="w-bits">
        <label className="w-tags">tags<input type="text" value={p.tags} maxLength={200} autoComplete="off" autoCapitalize="none" placeholder="cooking, purdue" onChange={(e) => set({ tags: e.target.value })} /></label>
        <label className="w-date">date<input type="date" value={p.date} required onChange={(e) => set({ date: e.target.value })} /></label>
        <span className="w-add"><label>{src ? 'change the picture' : 'add a picture'}<input type="file" accept="image/*" onChange={(e) => { picture(e.target.files[0]); e.target.value = '' }} /></label>
          {src && <button type="button" className="lk" onClick={() => set({ pic: '', preview: '', alt: '' })}>take it off</button>}</span>
        {more.length > 0 && <div className="w-used" role="group" aria-label="tags you've used before">{more.map((t) => <button type="button" key={t} onClick={() => set({ tags: [...mine, t].join(', ') })}>{t}</button>)}</div>}
      </div>

      <div className="w-band">
        <button className="d-go" disabled={busy}>{up ? 'save changes' : 'post it'}</button>
        <button type="button" className="lk" disabled={busy} onClick={() => save(true)}>{up ? 'take it off the blog' : 'save as a draft'}</button>
        {p.words.trim() && <button type="button" className="lk" aria-pressed={look} onClick={() => setLook(!look)}>{look ? 'keep writing' : 'see how it looks'}</button>}
      </div>
      <div className="w-end">
        {!say && <span className="w-kept">{p.preview ? 'the picture goes up when you save' : kept}</span>}
        <p className="d-say" role="status">{say}{note && say === note && up && <> <Link to={`/blog/${start.slug}`}>go see it</Link></>}</p>
        {start.id ? <>{changed && <Sure onYes={toss}>undo my changes</Sure>}<Sure onYes={() => { spot.latest = null; clearTimeout(spot.wait); onDelete(start, spot.key) }}>delete it</Sure></> : !isEmpty(p) && <Sure onYes={toss}>throw it out</Sure>}
      </div>
    </form>
  )
}

const nameOf = (p) => p.title.trim() || p.words.trim().split('\n')[0].slice(0, 60) || 'no title yet'

// everything I've written, next to the page like it is on the blog
function MyPosts({ list, here, likes, onOpen, onNew }) {
  const kinds = [['not finished', list.filter((x) => !x.up)], ['on the blog', list.filter((x) => x.up)]]
  return (
    <nav className="w-list" aria-label="my posts">
      <button className="w-new" aria-current={here === 'new' ? 'true' : undefined} onClick={onNew}>new post</button>
      {kinds.map(([kind, all]) => all.length > 0 && (
        <section key={kind}>
          <h2>{kind}</h2>
          <ul>{all.map((x) => (
            <li key={x.id}><button aria-current={here === x.id ? 'true' : undefined} onClick={() => onOpen(x)}>{nameOf(x.p)}
              <span>{dotted(x.p.date || today())}{x.up && x.half && ', not saved yet'}{likes[x.id] > 0 && `, ${likes[x.id]} ${likes[x.id] === 1 ? 'bear' : 'bears'}`}</span></button></li>
          ))}</ul>
        </section>
      ))}
    </nav>
  )
}

// saved posts and half written ones in one list. a post I'm in the middle of changing is only in here once.
function together(posts, halves) {
  const alone = halves.filter((h, i) => !posts.some((p) => p.id === h.p.id) || halves.findIndex((x) => x.p.id === h.p.id) !== i)
  return [
    ...alone.map((h) => ({ id: h.key, half: h, p: h.p, up: false })),
    ...posts.map((post) => { const half = halves.find((h) => h.p.id === post.id); return { id: post.id, post, half, p: half?.p || post, up: !post.hidden } })
  ]
}

const wide = () => window.matchMedia('(min-width:721px)').matches

function DeskBlog({ onLocked }) {
  const [got, setGot] = useState(null)   // { posts, halves, likes }
  const [open, setOpen] = useState(null) // the page that's out: { start, half, here, n }
  const [say, setSay] = useState('')
  const leave = useRef(null)
  const top = useRef(null)
  const count = useRef(0)

  const turnTo = (page) => {
    count.current += 1
    setOpen({ ...page, n: count.current })
    if (!wide()) top.current?.scrollIntoView({ block: 'start' })
  }
  const show = (x, posts) => {
    const was = posts.find((p) => p.id === x.p.id)
    // if the post it belonged to got deleted, it's a new post now
    if (x.half) turnTo({ here: x.id, half: x.half, start: { ...blank(), ...x.p, id: was?.id, slug: was?.slug, date: x.p.date || today(), hidden: was ? was.hidden : false } })
    else turnTo({ here: x.id, start: fromPost(x.post) })
  }
  const load = async () => {
    setSay('')
    try {
      await sendWaiting().catch(() => {})
      const d = await ask('posts')
      setGot(d)
      return d
    } catch (err) {
      if (err.status === 401) onLocked()
      else setSay(err.message)
    }
  }
  // on a computer the page is already out, with whatever I was in the middle of
  const begin = async () => {
    const d = await load()
    if (!d || !wide()) return
    const last = together(d.posts, d.halves).find((x) => !x.up)
    if (last) show(last, d.posts)
    else turnTo({ here: 'new', start: blank() })
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { begin() }, [])

  // finish sending this page before getting out another one
  const swap = async (next) => {
    await leave.current?.()
    const d = await load()
    if (d) next(d)
  }
  const pick = (x) => swap((d) => {
    const now = together(d.posts, d.halves).find((y) => y.id === x.id)
    if (now) show(now, d.posts)
    else setOpen(null)
  })

  const onKept = (key, half, was = key) => {
    setGot((d) => ({ ...d, halves: [...(half ? [half] : []), ...d.halves.filter((h) => h.key !== key)] }))
    setOpen((o) => (o && !o.start.id && (o.here === 'new' || o.here === was) ? { ...o, here: half ? key : 'new' } : o))
  }
  const onSaved = (posts, saved, key) => {
    setGot((d) => ({ ...d, posts, halves: d.halves.filter((h) => h.key !== key) }))
    turnTo({ here: saved.id, start: fromPost(saved), note: saved.hidden ? 'saved, just for you (˘ᵕ˘)' : "it's up! give the blog a few seconds (˶ᵔᵕᵔ˶)" })
  }
  const onTossed = (key) => {
    const halves = got.halves.filter((h) => h.key !== key)
    const post = got.posts.find((p) => p.id === open.start.id)
    setGot({ ...got, halves })
    if (post) turnTo({ here: post.id, start: fromPost(post) })
    else if (wide()) turnTo({ here: 'new', start: blank() })
    else setOpen(null)
  }
  const onDelete = async (p, key) => {
    try {
      const { posts } = await ask('unpost', { id: p.id })
      await throwOut(key).catch(() => {})
      forgetPosts()
      setGot((d) => ({ ...d, posts, halves: d.halves.filter((h) => h.key !== key) }))
      if (wide()) turnTo({ here: 'new', start: blank() })
      else setOpen(null)
      setSay(`deleted ${p.title}`)
    } catch (err) {
      if (err.status === 401) onLocked()
      else setSay(err.message)
    }
  }

  return (
    <div className={open ? 'w-desk out' : 'w-desk'} ref={top}>
      {(say || !got) && <p className="d-say w-say" role="status">{say || 'loading'}{!got && say && <> <button className="lk" onClick={begin}>try again</button></>}</p>}
      {open && <button className="lk w-back" onClick={() => swap(() => setOpen(null))}>my posts</button>}
      {open && got && <Write key={open.n} {...open} leave={leave} used={allTags(got.posts)} onKept={onKept} onSaved={onSaved} onTossed={onTossed} onDelete={onDelete} onLocked={onLocked} />}
      {got && <MyPosts list={together(got.posts, got.halves)} here={open?.here} likes={got.likes} onOpen={pick} onNew={() => swap(() => turnTo({ here: 'new', start: blank(), fresh: true }))} />}
    </div>
  )
}

export default DeskBlog

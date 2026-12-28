import { useEffect, useRef, useState } from 'react'
import { ask, shrink } from '../../deskService'
import { dropHere, isEmpty, keepHere, newKey, send, sendWaiting, throwOut } from '../../halfWritten'
import { allTags, dotted, forgetPosts, postPic } from '../../posts'

const today = () => new Date().toLocaleDateString('en-CA')
const blank = () => ({ title: '', words: '', date: today(), alt: '', tags: '', hidden: false, pic: '', preview: '' })

const split = (tags) => tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)

// half is { key, at, p } when I'm picking something back up
function Write({ start, half, used, onSaved, onStop, onLocked }) {
  const [p, setP] = useState(start)
  const [kept, setKept] = useState('')
  const [spot] = useState(() => ({ key: half?.key || newKey(), at: half?.at, wait: 0, going: null, latest: null, now: start }))
  const [say, setSay] = useState('')
  const [busy, setBusy] = useState(false)
  const [sure, setSure] = useState(false)
  const title = useRef(null)
  const words = useRef(null)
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
              continue
            }
            const { key, at, copied } = await send(spot.key, now, spot.at)
            if (copied) dropHere(spot.key)
            Object.assign(spot, { key, at })
            if (spot.latest) continue
            dropHere(key)
            setKept(copied ? 'you were writing this somewhere else too, so this one is its own copy now' : 'kept. you can finish this on your phone or computer')
          } catch (err) {
            spot.latest ||= now
            keepHere(spot.key, spot.latest, spot.at)
            setKept(err.status === 401 ? 'only kept on this one until you unlock the drawer again' : "only kept on this one for now. it'll try again when you type")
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
  const back = async () => { await sendUp(); onStop() }
  const toss = async () => {
    clearTimeout(spot.wait)
    spot.latest = null
    await spot.going
    dropHere(spot.key)
    if (spot.at) await throwOut(spot.key).catch(() => {})
    onStop()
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
  const save = async (e) => {
    e.preventDefault()
    if (!p.title.trim()) { setSay('it needs a title first'); title.current.focus(); return }
    if (!p.words.trim() && !p.hidden) { setSay("there's nothing written yet. check the draft box to keep it for later."); words.current.focus(); return }
    setBusy(true)
    setSay('saving')
    try {
      clearTimeout(spot.wait)
      await spot.going
      const { preview, ...post } = p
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
  const flip = (t) => set({ tags: (mine.includes(t) ? mine.filter((m) => m !== t) : [...mine, t]).join(', ') })

  return (
    <form className="d-post" onSubmit={save} onPaste={(e) => { const f = e.clipboardData.files[0]; if (f) { e.preventDefault(); picture(f) } }}
      onDragOver={(e) => e.preventDefault()} onDrop={(e) => { if (e.dataTransfer.files[0]) { e.preventDefault(); picture(e.dataTransfer.files[0]) } }}>
      <label className="f"><span>title</span><input type="text" ref={title} value={p.title} maxLength={120} autoComplete="off" onChange={(e) => set({ title: e.target.value })} /></label>
      <label className="f"><span>the post. leave an empty line to start a new paragraph</span><textarea ref={words} value={p.words} maxLength={40000} rows={13} onChange={(e) => set({ words: e.target.value })} /></label>
      <div className="f">
        <label><span>tags, with commas between them. they only help search and rss</span><input type="text" className="d-tagbox" value={p.tags} maxLength={200} autoComplete="off" autoCapitalize="none" onChange={(e) => set({ tags: e.target.value })} /></label>
        {used.length > 0 && <div className="d-seg d-used" role="group" aria-label="tags you've used before">{used.map((t) => <button type="button" key={t} aria-pressed={mine.includes(t)} onClick={() => flip(t)}>{t}</button>)}</div>}
      </div>
      <div className="d-pair">
        <label className="f"><span>date</span><input type="date" value={p.date} required onChange={(e) => set({ date: e.target.value })} /></label>
        <div className="f"><span>picture, only if you want</span>
          <div className="d-snap">
            {src && <img src={src} alt="" />}
            <label className="d-swap">{src ? 'change it' : 'add a picture'}<input type="file" accept="image/*" aria-label="picture" onChange={(e) => { picture(e.target.files[0]); e.target.value = '' }} /></label>
            {src && <button type="button" className="lk" onClick={() => set({ pic: '', preview: '', alt: '' })}>take it off</button>}
          </div>
        </div>
      </div>
      {src && <label className="f"><span>what&apos;s in the picture, for people who can&apos;t see it</span><input type="text" value={p.alt} maxLength={300} autoComplete="off" onChange={(e) => set({ alt: e.target.value })} /></label>}
      <label className="d-hide"><input type="checkbox" checked={p.hidden} onChange={(e) => set({ hidden: e.target.checked })} />keep it as a draft</label>
      <div className="d-act"><button className="d-go" disabled={busy}>{p.hidden ? 'save the draft' : p.out && !start.hidden ? 'save it' : 'post it'}</button>
<button type="button" className="lk" onClick={back}>back to my list</button>
        {!isEmpty(p) && (spot.at || p !== start) && <button type="button" className="lk" onBlur={() => setSure(false)} onClick={() => (sure ? toss() : setSure(true))}>{sure ? 'for real?' : start.id ? 'undo my changes' : 'throw it out'}</button>}</div>
      <p className="d-kept">{p.preview ? `${kept}${kept ? '. ' : ''}the picture goes up when you save` : kept}</p>
      <p className="d-say" role="status">{say}</p>
    </form>
  )
}

function Row({ p, likes, onEdit, onRemove }) {
  const [sure, setSure] = useState(false)
  return (
    <li>
      <button className="d-row d-line" onClick={onEdit}><span><b>{p.title}</b>{dotted(p.date)}{p.hidden && ', draft'}{likes > 0 && `, ${likes} ${likes === 1 ? 'bear' : 'bears'}`}</span></button>
      <button className="lk" aria-label={sure ? `really delete ${p.title}` : `delete ${p.title}`} onBlur={() => setSure(false)} onClick={() => (sure ? onRemove() : setSure(true))}>{sure ? 'for real?' : 'delete'}</button>
    </li>
  )
}

const when = (at) => new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).toLowerCase()

function HalfRow({ h, onEdit }) {
  return <li><button className="d-row d-line" onClick={onEdit}><span><b>{h.p.title.trim() || h.p.words.trim().slice(0, 60) || 'no title yet'}</b>{h.p.id ? 'changes you haven\'t saved' : 'half written'}, {when(h.at)}</span></button></li>
}

function DeskBlog({ onLocked }) {
  const [posts, setPosts] = useState(null)
  const [writing, setWriting] = useState(null)
  const [say, setSay] = useState('')
  const [likes, setLikes] = useState({})
  const [halves, setHalves] = useState([])

  const failed = (err) => (err.status === 401 ? onLocked() : setSay(err.message))
  const load = () => { setSay(''); sendWaiting().catch(() => {}).then(() => ask('posts')).then((d) => { setPosts(d.posts); setLikes(d.likes); setHalves(d.halves) }).catch(failed) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [])

  const remove = async (p) => {
    try {
      setPosts((await ask('unpost', { id: p.id })).posts)
      forgetPosts()
      setSay(`deleted ${p.title}`)
    } catch (err) { failed(err) }
  }

  const stop = () => { setWriting(null); load() }
  const pickUp = (h) => {
    const was = posts.find((p) => p.id === h.p.id)
    setSay('')
    // if the post it belonged to got deleted, it's a new post now
    setWriting({ start: { ...blank(), ...h.p, id: was?.id, date: h.p.date || today(), out: was?.out }, half: h })
  }

  if (writing) return <Write {...writing} used={allTags(posts || [])} onLocked={onLocked} onStop={stop}
    onSaved={(all, p, done) => { setPosts(all); setHalves((h) => h.filter((x) => x.p.id !== p.id && x.key !== done)); setWriting(null); setSay(p.hidden ? `${p.title} is saved, just for you (˘ᵕ˘)` : `${p.title} is up! give the blog a few seconds (˶ᵔᵕᵔ˶)`) }} />
  return (
    <>
      <p className="d-say" role="status">{say}{posts === null && say && <> <button className="lk" onClick={load}>try again</button></>}</p>
      <button className="d-go" onClick={() => { setSay(''); setWriting({ start: blank() }) }}>write a post</button>
      {halves.length > 0 && <ul className="d-list d-posts" aria-label="not finished">{halves.map((h) => <HalfRow key={h.key} h={h} onEdit={() => pickUp(h)} />)}</ul>}
      {posts?.length > 0 && <ul className="d-list d-posts">{posts.map((p) => <Row key={p.id} p={p} likes={likes[p.id]} onEdit={() => { const h = halves.find((x) => x.p.id === p.id); if (h) pickUp(h); else setWriting({ start: { ...blank(), ...p, tags: (p.tags || []).join(', ') } }) }} onRemove={() => remove(p)} />)}</ul>}
      {!posts?.length && !halves.length && <p className="d-none">{posts ? 'nothing here yet. drafts and posts both show up in this list.' : say ? '' : 'loading'}</p>}
    </>
  )
}

export default DeskBlog

import { useEffect, useRef, useState } from 'react'
import { ask, shrink } from '../../deskService'
import { allTags, dotted, forgetPosts, postPic } from '../../posts'

const today = () => new Date().toLocaleDateString('en-CA')
const blank = () => ({ title: '', words: '', date: today(), alt: '', tags: '', hidden: false, pic: '', preview: '' })

// whatever's half written stays on this phone or computer until it's saved, so closing the page doesn't lose it
const KEY = 'half-written-post'
const halfWritten = {
  get: () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } },
  keep: (p) => { try { localStorage.setItem(KEY, JSON.stringify({ ...p, preview: '' })) } catch { /* it's only a backup */ } },
  drop: () => { try { localStorage.removeItem(KEY) } catch { /* same */ } }
}

const split = (tags) => tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)

function Write({ start, used, onSaved, onStop, onLocked }) {
  const [p, setP] = useState(start)
  const [say, setSay] = useState('')
  const [busy, setBusy] = useState(false)
  const [sure, setSure] = useState(false)
  const title = useRef(null)
  const words = useRef(null)
  const set = (more) => setP((was) => {
    const now = { ...was, ...more }
    halfWritten.keep(now)
    return now
  })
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
      const { preview, ...post } = p
      const { posts, saved } = await ask('post', { post: { ...post, tags: split(p.tags) }, picture: preview ? preview.split(',')[1] : undefined, noPicture: !preview && !p.pic })
      halfWritten.drop()
      forgetPosts()
      onSaved(posts, saved)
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
        <button type="button" className="lk" onBlur={() => setSure(false)} onClick={() => { if (p !== start && !sure) return setSure(true); halfWritten.drop(); onStop() }}>{sure ? 'throw out what you wrote?' : 'never mind'}</button></div>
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

function DeskBlog({ onLocked }) {
  const [posts, setPosts] = useState(null)
  const [writing, setWriting] = useState(halfWritten.get)
  const [say, setSay] = useState('')
  const [likes, setLikes] = useState({})

  const failed = (err) => (err.status === 401 ? onLocked() : setSay(err.message))
  const load = () => { setSay(''); ask('posts').then((d) => { setPosts(d.posts); setLikes(d.likes) }).catch(failed) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [])

  const remove = async (p) => {
    try {
      setPosts((await ask('unpost', { id: p.id })).posts)
      forgetPosts()
      setSay(`deleted ${p.title}`)
    } catch (err) { failed(err) }
  }

  if (writing) return <Write start={writing} used={allTags(posts || [])} onLocked={onLocked} onStop={() => setWriting(null)}
    onSaved={(all, p) => { setPosts(all); setWriting(null); setSay(p.hidden ? `${p.title} is saved, just for you (˘ᵕ˘)` : `${p.title} is up! give the blog a few seconds (˶ᵔᵕᵔ˶)`) }} />
  return (
    <>
      <p className="d-say" role="status">{say}{posts === null && say && <> <button className="lk" onClick={load}>try again</button></>}</p>
      <button className="d-go" onClick={() => { setSay(''); setWriting(blank()) }}>write a post</button>
      {posts?.length > 0 && <ul className="d-list d-posts">{posts.map((p) => <Row key={p.id} p={p} likes={likes[p.id]} onEdit={() => setWriting({ ...blank(), ...p, tags: (p.tags || []).join(', ') })} onRemove={() => remove(p)} />)}</ul>}
      {!posts?.length && <p className="d-none">{posts ? 'nothing here yet. drafts and posts both show up in this list.' : say ? '' : 'loading'}</p>}
    </>
  )
}

export default DeskBlog

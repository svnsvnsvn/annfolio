import { useEffect, useState } from 'react'
import { sound } from '../../sounds'
import PixelGif from './PixelGif'

const BEARS = [['love', 'love it'], ['yay', 'yay'], ['wow', 'so cool'], ['haha', 'haha'], ['aw', 'felt that']]

// five bears peeking over the end of a post, and the one you pick stands up.
// one bear per person. pressing another one moves it, and pressing the same one takes it back.
function Bears({ post }) {
  const [likes, setLikes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [say, setSay] = useState('')

  useEffect(() => {
    let here = true
    fetch(`/api/likes?post=${post}`).then((r) => (r.ok ? r.json() : null)).then((d) => { if (here) setLikes(d) }).catch(() => {})
    return () => { here = false }
  }, [post])

  const press = async (bear) => {
    if (busy || !likes) return
    const was = likes
    const pick = was.mine === bear ? null : bear
    const counts = { ...was.counts }
    if (was.mine) counts[was.mine] -= 1
    if (pick) counts[pick] = (counts[pick] || 0) + 1
    setLikes({ counts, mine: pick })
    setBusy(true)
    setSay('')
    if (pick) sound('pop')
    try {
      const res = await fetch('/api/likes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ post, pick }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setLikes(data)
    } catch (err) {
      setLikes(was)
      setSay(err instanceof TypeError ? "that didn't go through. try again." : err.message)
    }
    setBusy(false)
  }

  return (
    <>
    <p className="bears-say" role="status">{say}</p>
    <div className="bears" role="group" aria-label="leave a bear">
      {BEARS.map(([bear, words]) => {
        const n = likes?.counts[bear] || 0
        return (
          <button key={bear} aria-pressed={likes?.mine === bear} aria-label={n ? `${words}, ${n}` : words} disabled={!likes} onClick={() => press(bear)}>
            <PixelGif name={`bear-${bear}`} alt="" width="40" height="40" />
            <span>{words}{n > 0 && <b>{n}</b>}</span>
          </button>
        )
      })}
    </div>
    </>
  )
}

export default Bears

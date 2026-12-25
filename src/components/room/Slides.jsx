import { useEffect, useRef, useState } from 'react'
import { sound } from '../../sounds'

const file = (slug, i) => `/img/${slug}/${String(i + 1).padStart(2, '0')}.webp`

// A slide deck you can flip through: tap the slide, use the arrow keys or swipe.
function Slides({ slug, name, slides }) {
  const [on, setOn] = useState(0)
  const startX = useRef(null)
  const swiped = useRef(false)
  const last = slides.length - 1
  const go = (i) => {
    const to = Math.max(0, Math.min(last, i))
    if (to !== on) sound('flip')
    setOn(to)
  }

  // have the next one ready so flipping feels instant
  useEffect(() => {
    if (on < last) new Image().src = file(slug, on + 1)
  }, [on, last, slug])

  const onKey = (e) => {
    const to = { ArrowRight: on + 1, ArrowLeft: on - 1, Home: 0, End: last }[e.key]
    if (to === undefined) return
    e.preventDefault()
    go(to)
  }
  const onUp = (e) => {
    const moved = startX.current === null ? 0 : e.clientX - startX.current
    startX.current = null
    swiped.current = Math.abs(moved) > 40
    if (swiped.current) go(on + (moved < 0 ? 1 : -1))
  }
  const onClick = () => {
    if (!swiped.current) go(on === last ? 0 : on + 1)
    swiped.current = false
  }

  return (
    <div className="slides" role="group" aria-label={`${name} slides`} onKeyDown={onKey}>
      <button type="button" className="slide" onPointerDown={(e) => { startX.current = e.clientX }} onPointerUp={onUp} onPointerCancel={() => { startX.current = null }} onClick={onClick}>
        <img className="pic" src={file(slug, on)} alt={slides[on]} width="1600" height="900" draggable="false" />
      </button>
      <div className="slide-nav">
        <button type="button" className="lk" disabled={on === 0} onClick={() => go(on - 1)}>« back</button>
        <span aria-live="polite">{on + 1} of {slides.length}<span className="s-hush">. {slides[on]}</span></span>
        <button type="button" className="lk" disabled={on === last} onClick={() => go(on + 1)}>next »</button>
      </div>
    </div>
  )
}

export default Slides

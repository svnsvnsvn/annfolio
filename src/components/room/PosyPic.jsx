import { useEffect, useRef, useState } from 'react'

const layers = ['back', 'flowers', 'front'].map((n) => `/img/posy/${n}.webp`)

// Posy's picture. Point at it and the flowers duck into the page, the answer gets highlighted,
// then they pop back up. The still picture is always underneath, so nothing breaks if the layers don't load.
// big is the one on Posy's own page. It plays by itself once on a phone since there's nothing to hover with.
function PosyPic({ src, alt, big }) {
  const box = useRef(null)
  const over = useRef(false)
  const [ready, setReady] = useState(false)
  const [go, setGo] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return undefined
    const mouse = matchMedia('(hover:hover)').matches
    if (!mouse && !big) return undefined
    let on = true
    Promise.all(layers.map((s) => { const i = new Image(); i.src = s; return i.decode() }))
      .then(() => on && setReady(true)).catch(() => {})
    return () => { on = false }
  }, [big])

  useEffect(() => {
    if (!ready) return undefined
    const el = box.current.closest('a') || box.current
    const enter = () => { over.current = true; setGo(true) }
    const leave = () => { over.current = false; setGo((g) => (g === 'awake' ? false : g)) }
    const focus = () => { if (el.matches(':focus-visible')) enter() }
    const evs = [['pointerenter', enter], ['pointerleave', leave], ['focus', focus], ['blur', leave]]
    evs.forEach(([n, f]) => el.addEventListener(n, f))
    let io
    if (el.matches(':hover')) enter()
    else if (big && !matchMedia('(hover:hover)').matches) {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setGo(true) } }, { threshold: 0.6 })
      io.observe(el)
    }
    return () => { evs.forEach(([n, f]) => el.removeEventListener(n, f)); io?.disconnect() }
  }, [ready, big])

  // let it finish even if the mouse already left. While it stays, the crayon keeps wiggling
  const done = (e) => { if (e.animationName === 'posy-pop') setGo(over.current ? 'awake' : false) }

  return (
    <span ref={box} className={`pic posy-pic${big ? ' big' : ''}${go ? ' go' : ''}${go === 'awake' ? ' awake' : ''}`}>
      <span className="posy-in">
        <img src={src} alt={alt} />
        {ready && (
          <span className="posy-layers" aria-hidden="true">
            <i className="posy-well"><i className="posy-flowers" onAnimationEnd={done}><i /></i></i>
            <i className="posy-front" />
            <i className="posy-mark" />
          </span>
        )}
      </span>
    </span>
  )
}

export default PosyPic

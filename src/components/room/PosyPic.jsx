import { useEffect, useRef, useState } from 'react'

const layers = ['back', 'flowers', 'front'].map((n) => `/img/posy/${n}.webp`)

// Posy's picture. The flowers sway while you point at it. The still picture is always underneath,
// so nothing breaks if the layers don't load.
// big is the one on Posy's own page. It sways by itself once on a phone since there's nothing to hover with.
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
    const leave = () => { over.current = false }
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

  // finish the sway they're on so they never snap back
  const done = () => { if (!over.current) setGo(false) }

  return (
    <span ref={box} className={`pic posy-pic${big ? ' big' : ''}${go ? ' go' : ''}`}>
      <span className="posy-in">
        <img src={src} alt={alt} />
        {ready && (
          <span className="posy-layers" aria-hidden="true">
            <i className="posy-well"><i className="posy-flowers" onAnimationIteration={done} /></i>
            <i className="posy-front" />
          </span>
        )}
      </span>
    </span>
  )
}

export default PosyPic

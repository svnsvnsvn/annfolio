import { useEffect, useRef, useState } from 'react'

const layers = ['back', 'flowers', 'front'].map((n) => `/img/posy/${n}.webp`)

// Posy's picture. The flowers sway while you point at it. The still picture is always underneath,
// so nothing breaks if the layers don't load.
// big is the one on Posy's own page. It sways by itself once on a phone since there's nothing to hover with.
function PosyPic({ src, alt, big }) {
  const box = useRef(null)
  const stems = useRef(null)
  const [ready, setReady] = useState(false)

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
    // one slow swing. how far it leans fades in and out, so it never starts, stops or turns suddenly
    let over = false, once = 0, lean = 0, t = 0, last = 0, frame = 0
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      once = Math.max(0, once - dt)
      t += dt
      lean += ((over || once ? 1 : 0) - lean) * (1 - Math.exp(-dt * 1.6))
      const still = !over && !once && lean < 0.01
      stems.current.style.transform = still ? '' : `rotate(${(-1.8 * lean * Math.sin(t * 1.3)).toFixed(3)}deg)`
      frame = still ? 0 : requestAnimationFrame(step)
      if (still) { t = 0; lean = 0 }
    }
    const start = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
    const enter = () => { over = true; start() }
    const leave = () => { over = false }
    const focus = () => { if (el.matches(':focus-visible')) enter() }
    const evs = [['pointerenter', enter], ['pointerleave', leave], ['focus', focus], ['blur', leave]]
    evs.forEach(([n, f]) => el.addEventListener(n, f))
    let io
    if (el.matches(':hover')) enter()
    else if (big && !matchMedia('(hover:hover)').matches) {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); once = 5; start() } }, { threshold: 0.6 })
      io.observe(el)
    }
    return () => { evs.forEach(([n, f]) => el.removeEventListener(n, f)); io?.disconnect(); cancelAnimationFrame(frame) }
  }, [ready, big])

  return (
    <span ref={box} className={`pic posy-pic${big ? ' big' : ''}`}>
      <span className="posy-in">
        <img src={src} alt={alt} />
        {ready && (
          <span className="posy-layers" aria-hidden="true">
            <i className="posy-well"><i className="posy-flowers" ref={stems} /></i>
            <i className="posy-front" />
          </span>
        )}
      </span>
    </span>
  )
}

export default PosyPic

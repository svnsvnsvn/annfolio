import { useCallback, useEffect, useRef, useState } from 'react'
import PixelGif from './PixelGif'

// the footer is her runway. she walks it once when you get down there, and again whenever you tap her:
// past everybody, a pose while the cameras go off, back again and a few hearts from the gun
const PACE = 24 / 0.64 // pixels a second, so her feet don't slide
const wait = (ms) => new Promise((r) => { setTimeout(r, ms) })
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let walked = false

const SHOT = 500 // her gun kicks once every half second

function Diva() {
  const me = useRef(null)
  const busy = useRef(false)
  const gone = useRef(false)
  const [look, setLook] = useState('')
  const [left, setLeft] = useState(false)
  const [flashes, setFlashes] = useState([])
  const [shots, setShots] = useState(0)

  const go = useCallback(async () => {
    const el = me.current
    // not while my dream bubbles have everybody
    if (!el || busy.current || still() || document.querySelector('.held')) return
    busy.current = true
    walked = true
    const row = el.parentElement.getBoundingClientRect()
    const her = el.getBoundingClientRect()
    const friends = [...el.parentElement.querySelectorAll('img')].filter((i) => !el.contains(i)).map((i) => [i, i.getBoundingClientRect()])
    const far = Math.round(her.left - Math.max(row.left + 34, friends[0][1].left - 44))
    const time = far / PACE * 1000

    const walk = (from, to) => {
      setLook('-strut')
      for (const [img, r] of friends) {
        const at = Math.abs(r.left + r.width / 2 - (her.left + 11) + from) / PACE * 1000
        img.animate([{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], { delay: Math.max(0, at - 160), duration: 300, easing: 'steps(6)' })
      }
      return el.animate([{ transform: `translateX(${-from}px)` }, { transform: `translateX(${-to}px)` }], { duration: time, easing: `steps(${far})`, fill: 'forwards' }).finished
    }

    try {
      for (const n of ['strut', 'pose', 'fire']) new Image().src = `/img/pixels/bayonetta-${n}.gif`
      setLeft(true)
      await walk(0, far)
      if (gone.current) return
      setLook('-pose')
      setFlashes(friends.flatMap(([, r], i) => [0, 1].map((k) => ({ x: Math.round(r.left - row.left + r.width * (k ? 0.75 : 0.2)), y: Math.round(row.bottom - r.top - 4 + (i * 7 + k * 11) % 13), at: (i * 230 + k * 610) % 1250 }))))
      await wait(1900)
      setFlashes([])
      setLeft(false)
      await walk(far, 0)
      if (gone.current) return
      setLook('-fire')
      setShots(3)
      await wait(3 * SHOT - 60)
      setLook('')
      await wait(900)
    } catch { /* she was called off */ }
    if (gone.current) return
    el.getAnimations().forEach((a) => a.cancel())
    setShots(0)
    setLook('')
    busy.current = false
  }, [])

  useEffect(() => {
    gone.current = false
    if (walked) return undefined
    let t
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t)
      if (e.isIntersecting && !walked) t = setTimeout(go, 900)
    }, { threshold: 1 })
    eye.observe(me.current)
    return () => { clearTimeout(t); eye.disconnect() }
  }, [go])
  useEffect(() => () => { gone.current = true }, [])

  return (
    <>
      {flashes.map((f, i) => (
        <svg key={i} className="flash" style={{ left: f.x, bottom: f.y, animationDelay: `${f.at}ms` }} viewBox="0 0 11 11" width="22" height="22" aria-hidden="true">
          <path fill="#F2C54B" d="M5 0h1v3h1v1h1v1h3v1H8v1H7v1H6v3H5V8H4V7H3V6H0V5h3V4h1V3h1z" />
          <path fill="#FFF8E0" d="M5 4h1v1h1v1H6v1H5V6H4V5h1z" />
        </svg>
      ))}
      <button ref={me} type="button" className={`diva${left ? ' left' : ''}`} onClick={go} aria-label="Bayonetta, send her down the runway">
        <PixelGif name={`bayonetta${look}`} className="px" alt="" width="54" height="54" />
        {Array.from({ length: shots }, (_, i) => (
          <svg key={i} className="shot" style={{ animationDelay: `${i * SHOT + 250}ms` }} viewBox="0 0 9 8" width="14" height="12" aria-hidden="true">
            <path fill="#E06A8E" d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
            <path fill="#FFD3E0" d="M2 1h1v1H2v1H1V2h1z" />
          </svg>
        ))}
      </button>
    </>
  )
}

export default Diva

import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTheme } from '../../context/hooks'
import { dream } from '../../dream'

// The sleeping pixel Seven in the banner. She breathes and so do her drawn dream bubbles, and poking her
// twice lets the bubbles loose (see dream.js). Purely decoration, so screen readers skip it.

// where things are inside banner.jpg (1792 x 500), so they follow her when the banner crops on phones
const IMG = { w: 1792, h: 500 }
const HER = { x: 1325, y: 130, w: 467, h: 365 }
// her own dream bubbles, lifted out of the banner (public/img/dream-*.png), with the spot behind them painted back in
const PATCH = { x: 1350, y: 190, w: 70, h: 78 }
const DREAMS = [{ cls: 'big', x: 1358, y: 196, w: 44, h: 42 }, { cls: 'small', x: 1386, y: 234, w: 26, h: 28 }]

function SleepyMe() {
  const ref = useRef(null)
  const toy = useRef(null)
  const [box, setBox] = useState(null)
  const { theme } = useTheme()
  const { pathname } = useLocation()

  // the banner covers its box and is pinned to the right so she never gets cropped out. work out where she lands
  useEffect(() => {
    const ban = ref.current && ref.current.parentElement
    if (!ban) return
    const measure = () => {
      const w = ban.clientWidth, h = ban.clientHeight, s = Math.max(w / IMG.w, h / IMG.h)
      const ox = w - IMG.w * s, oy = (h - IMG.h * s) / 2
      const rect = (r) => ({ left: ox + r.x * s, top: oy + r.y * s, width: r.w * s, height: r.h * s })
      setBox({ her: rect(HER), patch: rect(PATCH), dreams: DREAMS.map((d) => ({ ...rect(d), cls: d.cls })) })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(ban)
    measure()
    return () => ro.disconnect()
  }, [])

  // leaving the page puts everything back first
  useEffect(() => () => {
    toy.current?.destroy()
    toy.current = null
  }, [pathname])

  // the lights changed, so the things in the bubbles go home and get dressed again
  useEffect(() => { toy.current?.popAll() }, [theme])

  const poke = () => {
    toy.current ??= dream(ref.current)
    toy.current.poke()
  }

  return (
    <div ref={ref} className="sleepy-wrap" aria-hidden="true">
      {box && (
        <>
          <img className="dream-patch" src="/img/dream-patch.png" alt="" style={box.patch} />
          <button type="button" tabIndex={-1} className="sleepy" style={box.her} onClick={poke}><span className="sleepy-me"><i /></span></button>
          {box.dreams.map((d) => (
            <img key={d.cls} className={`dream ${d.cls}`} src={`/img/dream-${d.cls}.png`} alt="" style={{ left: d.left, top: d.top, width: d.width, height: d.height }} />
          ))}
        </>
      )}
    </div>
  )
}

export default SleepyMe

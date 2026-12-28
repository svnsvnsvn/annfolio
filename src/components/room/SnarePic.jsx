import { useEffect, useId, useRef } from 'react'
import { useTheme } from '../../context/hooks'
import '../../styles/snare.css'

// where her eyes go, in percent of the picture's width
const eyes = {
  big: { at: [[67.51, 20.36], [72.61, 20.36]], r: 1.01, h: 62.5 },
  little: { at: [[44.48, 23.6], [55.52, 23.6]], r: 2.19, h: 75 }
}

// snare's front page. the spider's eyes are drawn on top of the picture so they can watch the mouse
function SnarePic({ alt, live, big }) {
  const night = useTheme().theme === 'dark'
  const look = useRef(null)
  const bead = useId()
  const size = big ? 'big' : 'little'
  const { at, r, h } = eyes[size]

  useEffect(() => {
    if (!matchMedia('(hover:hover)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return undefined
    const move = (e) => {
      const b = look.current.getBoundingClientRect()
      const x = e.clientX - b.x - b.width / 2
      const y = e.clientY - b.y - b.height / 2
      const far = Math.hypot(x, y) || 1
      const reach = r * 0.6 * Math.min(1, far / 90)
      look.current.style.transform = `translate(${((x / far) * reach).toFixed(2)}px, ${((y / far) * reach).toFixed(2)}px)`
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [r])

  return (
    <span className={`pic snare-pic ${size}`}>
      <img src={`/img/snare/${size}${night ? '-night' : ''}.webp`} alt={alt} />
      <svg viewBox={`0 0 100 ${h}`} aria-hidden="true">
        <radialGradient id={bead} cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#6d6d78" /><stop offset=".22" stopColor="#26262b" /><stop offset="1" stopColor="#060607" /></radialGradient>
        <g ref={look} className="snare-look"><g className="snare-eyes">{at.map(([x, y]) => <circle key={x} cx={x} cy={y} r={r} fill={`url(#${bead})`} />)}</g></g>
      </svg>
      {/* the button in the picture works. there's a normal link under the page for everyone else */}
      {live && <a className="snare-go" href={`${live}/#check`} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" />}
    </span>
  )
}

export default SnarePic

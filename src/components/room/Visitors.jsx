import { useEffect, useState } from 'react'
import Box from './Box'
import Kao from './Kao'

// The visitors box, live from /api/visits. Each browser asks to be counted once a day
// (the server also makes sure of that), and every other load just reads the numbers.
function Visitors() {
  const [n, setN] = useState(null)

  useEffect(() => {
    let alive = true
    const day = new Date().toDateString()
    const counted = localStorage.getItem('visitCounted') === day
    fetch(`/api/visits${counted ? '' : '?hit=1'}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return
        if (d && d.ready) {
          if (!counted) localStorage.setItem('visitCounted', day)
          setN(d)
        } else setN(false)
      })
      .catch(() => alive && setN(false))
    return () => { alive = false }
  }, [])

  const total = n ? String(n.total).padStart(6, '0').slice(-6) : '------'
  return (
    <Box title="visitors" cloth="bears" innerStyle={{ textAlign: 'center' }}>
      <span role="img" aria-label={n ? `${n.total} visitors` : 'no count yet'}>{total.split('').map((d, i) => <span key={i} className="dig">{d}</span>)}</span>
      <div className="today" style={{ justifyContent: 'center', marginTop: 4 }}>
        <span><b>{n ? n.today : '-'}</b> today</span>
      </div>
      <div className="muted vis-note" style={{ fontSize: 10, color: '#7A6B5B', marginTop: 3 }}>
        {n === false ? <>the counter is warming up <Kao>(˘ω˘)</Kao></> : 'thank you for visiting'}
      </div>
    </Box>
  )
}

export default Visitors

import { useEffect, useState } from 'react'
import Box from './Box'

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
    <Box title="visitors" innerStyle={{ textAlign: 'center' }}>
      <div className="today" style={{ marginBottom: 4 }}>
        <span>TODAY <b>{n ? n.today : '-'}</b></span><span>TOTAL <b>{n ? n.total : '-'}</b></span>
      </div>
      {total.split('').map((d, i) => <span key={i} className="dig">{d}</span>)}
      <div className="muted" style={{ fontSize: 10, color: '#7A6B5B', marginTop: 3 }}>
        {n === false ? 'the counter is warming up (˘ω˘)' : 'thank you for visiting'}
      </div>
    </Box>
  )
}

export default Visitors

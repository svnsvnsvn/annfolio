import { useEffect, useState } from 'react'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Ds from '../../components/room/Ds'
import spotifyService from '../../services/spotifyService'

function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return h === 1 ? '1 hour ago' : `${h} hours ago`
  const d = Math.round(h / 24)
  return d === 1 ? 'yesterday' : `${d} days ago`
}

function Life() {
  const [songs, setSongs] = useState(null)
  const [things, setThings] = useState(null)
  const [broken, setBroken] = useState(false)

  const stock = () => {
    setBroken(false)
    return fetch('/api/shelf').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => setThings(d.things)).catch(() => setBroken(true))
  }

  useEffect(() => {
    let alive = true
    stock()
    spotifyService.getRecentTracks(5).then((list) => { if (alive) setSongs(list) })
    return () => { alive = false }
  }, [])

  return (
    <Box level={1} title="life outside of work">
      <Crumb trail={[{ label: 'life outside of work' }]} />
      <div className="post-t">what i&apos;m watching, playing and listening to</div>
      <Ds things={things} broken={broken} retry={stock} />
      <div className="sub">recently played <span className="sm">from spotify</span></div>
      {songs === null && <div className="sm">loading…</div>}
      {songs && songs.length === 0 && <div className="sm">nothing to show right now</div>}
      {songs && songs.map((s, k) => {
        const Row = s.spotifyUrl ? 'a' : 'div'
        const props = s.spotifyUrl ? { href: s.spotifyUrl, target: '_blank', rel: 'noreferrer', style: { color: 'inherit', textDecoration: 'none' } } : {}
        return (
          <Row className="song" key={k} {...props}>
            <div className="art">{s.albumArt && <img src={s.albumArt} alt="" />}</div>
            <div><b>{s.name}</b><span className="sm">{s.artist}</span></div>
            <span className="sm when">{s.playedAt ? ago(s.playedAt) : ''}</span>
          </Row>
        )
      })}
    </Box>
  )
}

export default Life

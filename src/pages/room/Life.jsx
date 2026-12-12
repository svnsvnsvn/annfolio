import { useEffect, useState } from 'react'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import { watchGroups, ratingScale } from '../../data/watchlist'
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

  useEffect(() => {
    let alive = true
    spotifyService.getRecentTracks(5).then((list) => { if (alive) setSongs(list) })
    return () => { alive = false }
  }, [])

  return (
    <Box title="life outside of work">
      <Crumb trail={[{ label: 'life outside of work' }]} />
      <div className="post-t">what i&apos;m watching, playing and listening to</div>
      {watchGroups.map((g) => (
        <div key={g.name}>
          <div className="sub">{g.name}</div>
          <div className="covs">
            {g.items.map((w, k) => (
              <div className="cov" key={k}>
                <div className="poster">
                  {w.cover && <img src={w.cover} alt={`${w.title} cover`} />}
                  <span className="kind">{w.kind}</span>
                </div>
                <b>{w.title}</b><span className="sm">{w.status}</span>
                {w.rating && ratingScale[w.rating] && <span className="rate">{ratingScale[w.rating]}</span>}
                {w.note && <span className="sm">{w.note}</span>}
              </div>
            ))}
          </div>
        </div>
      ))}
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
      <div className="rec">(sample titles until you add your own)</div>
    </Box>
  )
}

export default Life

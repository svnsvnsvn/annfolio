import { useEffect, useState } from 'react'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import { shelves, ratingScale, statusWords } from '../../data/watchlist'
import { wip } from '../../data/site'
import Wip from '../../components/room/Wip'

const order = { now: 0, done: 1, next: 2 }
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
    <Box level={1} title="life outside of work">
      <Crumb trail={[{ label: 'life outside of work' }]} />
      <div className="post-t">what i&apos;m watching, playing and listening to</div>
      {wip.shelves && <><div className="sub">watching, playing and reading</div><Wip>my shelves are still being stocked (・ω・)</Wip></>}
      {!wip.shelves && shelves.filter((g) => g.items.length).map((g) => (
        <div key={g.kind} className={`shelf-k k-${g.kind}`}>
          <div className="sub">{g.kind} <span className="kjp">{g.jp}</span></div>
          <div className="covs">
            {[...g.items].sort((a, b) => order[a.status] - order[b.status]).map((w, k) => (
              <div className="cov" key={k}>
                <div className="poster">
                  {w.cover && <img src={w.cover} alt={`${w.title} cover`} />}
                  <span className={`kind st-${w.status}`}>{(statusWords[g.kind] || {})[w.status] || w.status}</span>
                </div>
                <b>{w.title}</b>{w.when && <span className="sm">{w.when}</span>}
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
    </Box>
  )
}

export default Life

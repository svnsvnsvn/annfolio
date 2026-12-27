import { useEffect, useState } from 'react'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Ds from '../../components/room/Ds'
import spotifyService from '../../services/spotifyService'
import { songId, useSnippet } from '../../snippet'

function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return h === 1 ? '1 hour ago' : `${h} hours ago`
  const d = Math.round(h / 24)
  return d === 1 ? 'yesterday' : `${d} days ago`
}

// hover it to hear it (when sound is on), or press the cover. the name goes to spotify.
function Song({ s }) {
  const id = songId(s.spotifyUrl)
  const { is, hover, press } = useSnippet(id)
  const hear = is === 'on' || is === 'loading'
  const cover = <>{s.albumArt && <img src={s.albumArt} alt="" />}</>
  const words = <><b>{s.name}</b><span className="sm">{is === 'none' ? 'no snippet for this one' : s.artist}</span></>
  return (
    <div className={`song ${is}`} {...hover}>
      {id
        ? <button className="art" onClick={press} aria-label={`${hear ? 'stop' : 'play a snippet of'} ${s.name}`}>{cover}<i><svg viewBox="0 0 8 8" aria-hidden="true"><path d={hear ? 'M1 1h2v6H1zM5 1h2v6H5z' : 'M2 0h2v1h1v1h1v1h1v2H6v1H5v1H4v1H2z'} /></svg></i></button>
        : <div className="art">{cover}</div>}
      {s.spotifyUrl ? <a className="words" href={s.spotifyUrl} target="_blank" rel="noreferrer">{words}</a> : <div className="words">{words}</div>}
      <span className="sm when">{s.playedAt ? ago(s.playedAt) : ''}</span>
    </div>
  )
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
      <h2 className="s-hush">what i&apos;m watching, playing and listening to</h2>
      <Ds things={things} broken={broken} retry={stock} />
      <h2 className="sub">recently played <span className="sm">from spotify</span></h2>
      {songs === null && <div className="sm">loading…</div>}
      {songs && songs.length === 0 && <div className="sm">nothing to show right now</div>}
      {songs && songs.map((s, k) => <Song key={k} s={s} />)}
    </Box>
  )
}

export default Life

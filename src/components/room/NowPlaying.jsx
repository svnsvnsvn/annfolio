import { useEffect, useState } from 'react'
import spotifyService from '../../services/spotifyService'

// The "now playing" box in the left column, live from Spotify
function NowPlaying() {
  const [track, setTrack] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    const load = async () => {
      const t = await spotifyService.getCurrentTrack()
      if (alive) { setTrack(t); setLoaded(true) }
    }
    load()
    const id = setInterval(load, 30000)
    return () => { alive = false; clearInterval(id) }
  }, [])

  const playable = track && track.spotifyUrl
  const Wrap = playable ? 'a' : 'div'
  const wrapProps = playable ? { href: track.spotifyUrl, target: '_blank', rel: 'noreferrer' } : {}

  return (
    <>
      <img className="pic" src="/img/chiikawa-music.jpg" alt="Chiikawa: this is true music" style={{ width: '100%', marginBottom: 6 }} />
      <Wrap {...wrapProps} style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'inherit', textDecoration: 'none' }}>
        <div className="np-art">{track && track.albumArt && <img src={track.albumArt} alt={`${track.album} cover`} />}</div>
        <div style={{ fontSize: 10, lineHeight: 1.35, minWidth: 0 }}>
          <b style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track ? track.name : loaded ? 'nothing on right now' : 'loading…'}</b>
          <span className="muted" style={{ color: '#7A6B5B' }}>{track ? track.artist : loaded ? '( ˘ω˘ ) zzz' : ''}</span>
          {track && <><br /><span style={{ color: '#93A86A' }}>{track.isPlaying ? 'playing now on spotify' : 'last played on spotify'}</span></>}
        </div>
      </Wrap>
    </>
  )
}

export default NowPlaying

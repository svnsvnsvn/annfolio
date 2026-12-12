import { useEffect, useState } from 'react'
import spotifyService from '../../services/spotifyService'

// The "now playing" box in the left column, live from Spotify.
// Dressed up as a little 2000s MD player: spinning disc, LCD with a
// scrolling title, bouncing EQ bars and a row of (mostly) pretend buttons.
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

  const playing = !!(track && track.isPlaying)
  const url = track && track.spotifyUrl
  const lcdText = track
    ? `♪ ${track.name} ／ ${track.artist} ☆ ${track.album || ''} ♪`
    : loaded ? '♪ nothing on right now ( ˘ω˘ ) zzz ♪' : '♪ loading… ♪'

  return (
    <div className={`np ${playing ? 'on' : ''}`}>
      <div className="np-hero">
        <img className="pic" src="/img/chiikawa-music.jpg" alt="Chiikawa: this is true music" />
        <span className="np-sticker">{playing ? '再生中' : '休憩中'}</span>
        {playing && <>
          <i className="np-note n1">♪</i><i className="np-note n2">♫</i><i className="np-note n3">♪</i>
        </>}
      </div>

      <div className="np-deck">
        <div className="np-top">
          {(() => {
            const disc = <>{track && track.albumArt && <img src={track.albumArt} alt="" />}<span className="np-hole" /></>
            return url
              ? <a className="np-disc" href={url} target="_blank" rel="noreferrer" title="open this song on spotify" aria-label="open this song on spotify">{disc}</a>
              : <div className="np-disc" aria-hidden="true">{disc}</div>
          })()}
          <div className="np-lcd">
            <div className="np-stat">
              <span>{playing ? '▶ PLAY' : track ? '■ STOP' : '-- ---'}</span>
              <span className="np-eq" aria-hidden="true"><b /><b /><b /><b /><b /></span>
            </div>
            <div className="np-scroll" title={track ? `${track.name} by ${track.artist}` : undefined}>
              {/* doubled so the marquee loops without a gap */}
              <span className="mq">{lcdText}&nbsp;&nbsp;&nbsp;{lcdText}&nbsp;&nbsp;&nbsp;</span>
            </div>
          </div>
        </div>

        <div className="np-keys">
          <span>◀◀</span>
          <span className="np-play">▶</span>
          <span>▶▶</span>
          {url
            ? <a className="np-heart" href={url} target="_blank" rel="noreferrer" title="love it? find it on spotify" aria-label="find this song on spotify">♥</a>
            : <span className="np-heart">♥</span>}
        </div>
        <div className="np-foot">{track ? (playing ? 'きいてる ♪ on spotify' : 'last played on spotify') : '♪ ♪ ♪'}</div>
      </div>
    </div>
  )
}

export default NowPlaying

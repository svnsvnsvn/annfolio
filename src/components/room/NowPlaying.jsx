import { useEffect, useState } from 'react'
import spotifyService from '../../services/spotifyService'
import { songId, useSnippet } from '../../snippet'

// Little drawn icons for the player keys. Plain characters like ▶ and ♥ turn into
// color emoji on phones and Macs, so the keys draw their own shapes instead.
const Tri = ({ x = 0, flip }) => <path d={flip ? `M${x + 4} 0 L${x} 3 L${x + 4} 6 Z` : `M${x} 0 L${x + 4} 3 L${x} 6 Z`} />
function Icon({ kind }) {
  const w = kind === 'play' ? 4 : kind === 'stop' ? 6 : kind === 'heart' ? 7 : 8
  return (
    <svg width={w} height="6" viewBox={`0 0 ${w} 6`} fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
      {kind === 'prev' && <><Tri flip /><Tri x={4} flip /></>}
      {kind === 'next' && <><Tri /><Tri x={4} /></>}
      {kind === 'play' && <Tri />}
      {kind === 'stop' && <path d="M0 0h6v6H0z" />}
      {/* a pixel heart */}
      {kind === 'heart' && <path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />}
    </svg>
  )
}

// The "now playing" box in the left column, live from Spotify.
// Dressed up as a little 2000s MD player: spinning disc, LCD with a
// scrolling title, bouncing EQ bars and a row of (mostly) pretend buttons.
// Play is real: it plays a snippet of the song.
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
  const id = songId(url)
  const snippet = useSnippet(id)
  const music = playing || snippet.is === 'on'
  const [sway, setSway] = useState(false)
  useEffect(() => { if (music) setSway(true) }, [music])
  const hear = snippet.is === 'on' || snippet.is === 'loading'
  const lcdText = track
    ? `♪ ${track.name} ／ ${track.artist} ☆ ${track.album || ''} ♪`
    : loaded ? '♪ nothing on right now ( ˘ω˘ ) zzz ♪' : '♪ loading… ♪'

  return (
    <div className={`np ${music ? 'on' : ''} ${snippet.is === 'on' ? 'snip' : ''}`}>
      <div className="np-hero">
        <div className="pic np-meadow">
          <img src="/img/chiikawa-meadow.jpg" width="360" height="317" alt="a chubby white bear with earphones in and its eyes closed. it says: this is true music" />
          {/* he finishes the sway he's in before he stops */}
          <img className={sway ? 'np-bear sway' : 'np-bear'} src="/img/chiikawa.webp" alt="" onAnimationIteration={() => { if (!music) setSway(false) }} />
        </div>
        <span className="np-sticker" role="img" aria-label={playing ? 'playing right now' : 'taking a break'}>{playing ? '再生中' : '休憩中'}</span>
      </div>

      <div className="np-deck" {...snippet.hover}>
        <div className="np-top">
          {(() => {
            const disc = <>{track && track.albumArt && <img src={track.albumArt} alt="" />}<span className="np-hole" /></>
            return url
              ? <a className="np-disc" href={url} target="_blank" rel="noreferrer" title="open this song on spotify" aria-label="open this song on spotify">{disc}</a>
              : <div className="np-disc" aria-hidden="true">{disc}</div>
          })()}
          <div className="np-lcd">
            <div className="np-stat" aria-hidden="true">
              <span>{snippet.is === 'on' ? '\u25B6\uFE0E SNIPPET' : snippet.is === 'loading' ? 'LOADING' : snippet.is === 'none' ? 'NO SNIPPET' : playing ? '\u25B6\uFE0E PLAY' : track ? '\u25A0\uFE0E STOP' : '-- ---'}</span>
              <span className="np-eq" aria-hidden="true"><b /><b /><b /><b /><b /></span>
            </div>
            <div className="np-scroll" role="img" aria-label={track ? `${track.name} by ${track.artist}` : loaded ? 'nothing on right now' : 'loading'} title={track ? `${track.name} by ${track.artist}` : undefined}>
              {/* doubled so the marquee loops without a gap */}
              <span className="mq">{lcdText}&nbsp;&nbsp;&nbsp;{lcdText}&nbsp;&nbsp;&nbsp;</span>
            </div>
          </div>
        </div>

        <div className="np-keys">
          <span aria-hidden="true"><Icon kind="prev" /></span>
          {id
            ? <button className="np-play" onClick={snippet.press} aria-label={hear ? 'stop the snippet' : 'play a snippet of this song'}><Icon kind={hear ? 'stop' : 'play'} /></button>
            : <span className="np-play" aria-hidden="true"><Icon kind="play" /></span>}
          <span aria-hidden="true"><Icon kind="next" /></span>
          {url
            ? <a className="np-heart" href={url} target="_blank" rel="noreferrer" title="love it? find it on spotify" aria-label="find this song on spotify"><Icon kind="heart" /></a>
            : <span className="np-heart" aria-hidden="true"><Icon kind="heart" /></span>}
        </div>
        <div className="np-foot" aria-hidden={track ? undefined : true}>{track ? (playing ? <><span role="img" aria-label="listening">きいてる ♪</span> on spotify</> : 'last played on spotify') : '♪ ♪ ♪'}</div>
      </div>
    </div>
  )
}

export default NowPlaying

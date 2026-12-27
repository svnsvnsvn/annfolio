import { useEffect, useRef, useState } from 'react'
import spotifyService from '../../services/spotifyService'
import { songId, useSnippet } from '../../snippet'

// spotify's covers come in a few sizes, and this swaps a tiny one for a medium one
const cover = (url) => (url || '').replace('ab67616d00004851', 'ab67616d00001e02').replace('ab67616d0000b273', 'ab67616d00001e02')

// what I'm playing goes first, then everything before it, each song once
function inLine(track, recent) {
  const seen = new Set()
  return [track, ...recent].filter((s) => {
    const id = s && songId(s.spotifyUrl)
    if (!id || seen.has(id)) return false
    return seen.add(id)
  })
}

// What I'm playing: an iPod that works. MENU is the songs I played lately, the arrows skip through
// them, play is a snippet of one, and the middle flips between the bear and the cover.
// The cover goes to the song on spotify.
function NowPlaying() {
  const [track, setTrack] = useState(null)
  const [recent, setRecent] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [picked, setPicked] = useState(null)   // a song they skipped to. nothing means whatever I'm on
  const [screen, setScreen] = useState('bear') // bear, cover or songs
  const [row, setRow] = useState(0)
  const [sway, setSway] = useState(false)
  const near = useRef(false)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    let alive = true
    const load = async () => {
      const t = await spotifyService.getCurrentTrack()
      if (alive) { setTrack(t); setLoaded(true) }
    }
    load()
    spotifyService.getRecentTracks(10).then((r) => { if (alive) setRecent(r) })
    const id = setInterval(load, 30000)
    return () => { alive = false; clearInterval(id) }
  }, [])

  const songs = inLine(track, recent)
  const at = Math.max(0, songs.findIndex((s) => songId(s.spotifyUrl) === picked))
  const song = songs[at] || track
  const id = song && songId(song.spotifyUrl)
  const live = at === 0 && Boolean(track?.isPlaying)
  const snippet = useSnippet(id)
  const hear = snippet.is === 'on' || snippet.is === 'loading'
  const music = live || snippet.is === 'on'

  // skipping while a snippet plays keeps the music going, like a real one
  const keepGoing = useRef(false)
  const { press } = snippet
  useEffect(() => {
    if (!keepGoing.current) return
    keepGoing.current = false
    press()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const goTo = (k, play) => {
    if (!songs[k]) return
    if (k === at) { if (play && !hear) press(); return }
    keepGoing.current = play
    setPicked(k === 0 ? null : songId(songs[k].spotifyUrl))
  }
  const skip = (by) => (screen === 'songs' ? setRow((r) => Math.min(songs.length - 1, Math.max(0, r + by))) : goTo(at + by, hear))
  const menu = () => { setRow(at); setScreen(screen === 'bear' ? 'songs' : 'bear') }
  const choose = (k) => { goTo(k, true); setScreen('bear') }
  const middle = () => (screen === 'songs' ? choose(row) : setScreen(screen === 'bear' ? 'cover' : 'bear'))

  // the list moves so the song you're on stays in sight
  const list = useRef(null)
  useEffect(() => {
    const li = screen === 'songs' && list.current?.children[row]
    if (li) list.current.scrollTop = li.offsetTop - li.offsetHeight * 2
  }, [screen, row])

  const says = !song ? (loaded ? 'nothing on right now' : 'loading')
    : screen === 'songs' ? 'songs'
      : snippet.is === 'none' ? 'no snippet' : screen === 'cover' ? (live ? 'now playing' : 'last played') : song.name

  return (
    <div className="np" {...snippet.hover}>
      {/* the bear sways while a mouse is on the ipod */}
      <div className="pod" onPointerEnter={(e) => { if (e.pointerType === 'mouse') { near.current = true; setSway(true) } }} onPointerLeave={() => { near.current = false }}>
        <img className="pod-body" src="/img/pod/ipod.webp" width="543" height="900" alt="" />
        <div className="pod-screen">
          <div className="pod-top">
            <div className="pod-says"><span className={says.length > 17 ? 'long' : undefined}>{says}{says.length > 17 && <i aria-hidden="true">{says}</i>}</span></div>
            <svg className={snippet.is === 'loading' ? 'pod-on wait' : 'pod-on'} viewBox="0 0 8 8" aria-hidden="true">{music ? <path d="M1 0l7 4-7 4z" /> : <path d="M1 0h2v8H1zM5 0h2v8H5z" />}</svg>
            <span className="pod-power" aria-hidden="true" />
          </div>
          {screen === 'bear' && (
            <div className="pod-scene">
              <img src="/img/pod/meadow.jpg" alt="a chubby white bear with earphones in and its eyes closed. it says: this is true music" />
              {/* he finishes the sway he's in before he stops */}
              <img className={sway ? 'pod-bear sway' : 'pod-bear'} src="/img/pod/bear.webp" alt="" onAnimationIteration={() => { if (!near.current) setSway(false) }} />
              {/* the middle button does this too, so keyboards skip it here */}
              {song?.albumArt && <button className="pod-cd" tabIndex={-1} aria-hidden="true" onClick={middle}><img src={cover(song.albumArt)} alt="" /></button>}
            </div>
          )}
          {screen === 'cover' && song && (
            <a className="pod-song" href={song.spotifyUrl} target="_blank" rel="noreferrer" aria-label={`${song.name} by ${song.artist}, on spotify`}>
              {song.albumArt && <img src={cover(song.albumArt)} alt="" />}
              <p><b>{song.name}</b>{song.artist}</p>
            </a>
          )}
          {screen === 'songs' && (
            <ul className="pod-list" ref={list}>
              {songs.map((s, k) => (
                <li key={songId(s.spotifyUrl)}><button tabIndex={-1} className={k === row ? 'here' : undefined} onClick={() => choose(k)}>{s.name}</button></li>
              ))}
            </ul>
          )}
        </div>
        <div className="pod-wheel" role="group" aria-label="ipod buttons" onClick={() => setTouched(true)}>
          <button className="w-menu" onClick={menu} aria-label={screen === 'bear' ? 'menu, songs i played lately' : 'back'} />
          <button className="w-prev" onClick={() => skip(-1)} aria-label="newer song" />
          <button className="w-next" onClick={() => skip(1)} aria-label="older song" />
          <button className="w-play" onClick={() => (screen === 'songs' ? choose(row) : press())} disabled={!id} aria-label={hear ? 'stop the snippet' : 'play a snippet of this song'} />
          <button className="w-middle" onClick={middle} aria-label={screen === 'songs' ? 'play this song' : screen === 'bear' ? 'see the cover' : 'see the bear'} />
        </div>
        {/* read out loud only once someone is using it, or every new song I play would interrupt them */}
        <p className="sr" aria-live={touched ? 'polite' : 'off'}>{screen === 'songs' ? songs[row] && `${songs[row].name} by ${songs[row].artist}` : song && `${song.name} by ${song.artist}`}</p>
      </div>
    </div>
  )
}

export default NowPlaying

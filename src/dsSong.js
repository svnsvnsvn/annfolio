import { onSoundChange, soundIsOn } from './sounds'

// The music on the ds. Songs loop under everything else, quieter than the buttons.
// Nothing downloads unless sound is on.
const QUIET = 0.15

let ctx = null
let want = null      // the song that should be on, or nothing
let playing = null   // { name, src, gain }
let hushed = false   // a snippet is playing, so this waits its turn
let tape = {}        // the last song that got loaded: { name, sound }

function open(name) {
  if (tape.name !== name) {
    const sound = fetch(`/songs/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((file) => ctx.decodeAudioData(file))
      .catch(() => { if (tape.name === name) tape = {} })
    tape = { name, sound }
  }
  return tape.sound
}

function stop() {
  if (!playing) return
  const { src, gain } = playing
  playing = null
  gain.gain.cancelScheduledValues(ctx.currentTime)
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
  src.stop(ctx.currentTime + 0.8)
}

async function check() {
  const name = soundIsOn() && !document.hidden && !hushed ? want : null
  if (!name) return stop()
  // browsers stay silent until someone has tapped something, so wait for that
  if (!ctx) {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
    ctx = new AudioContext()
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  if (playing?.name === name) return
  stop()
  const sound = await open(name)
  // they may have switched songs or turned it off while it was loading
  if (!sound || playing || want !== name || !soundIsOn() || document.hidden || hushed) return
  const src = ctx.createBufferSource()
  src.buffer = sound
  src.loop = true
  const gain = ctx.createGain()
  gain.gain.value = 0
  src.connect(gain).connect(ctx.destination)
  src.start(ctx.currentTime + 0.25)
  gain.gain.setTargetAtTime(QUIET, ctx.currentTime + 0.25, 0.2)
  playing = { name, src, gain }
}

export function hushSong(quiet) {
  if (hushed === quiet) return
  hushed = quiet
  check()
}

const taps = ['click', 'keydown', 'touchend']
const tap = () => { if (!playing || ctx?.state !== 'running') check() }

// plays a song for as long as the ds is on screen. call what it gives back to stop.
export function playSong(name) {
  want = name
  const off = onSoundChange(check)
  document.addEventListener('visibilitychange', check)
  taps.forEach((e) => document.addEventListener(e, tap))
  check()
  return () => {
    want = null
    off()
    document.removeEventListener('visibilitychange', check)
    taps.forEach((e) => document.removeEventListener(e, tap))
    stop()
  }
}

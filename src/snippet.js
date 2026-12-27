import { useEffect, useRef, useSyncExternalStore } from 'react'
import { hushSong } from './dsSong'
import { onSoundChange, soundIsOn } from './sounds'

// Snippets of the songs I've been listening to. Hovering one plays it when the site's sound is on.
// Pressing play always works, since that's asking for it. Only one plays at a time.
const LOUD = 0.55
let now = { id: null, is: 'off' }   // is: off, loading, on or none (no snippet for this song)
let pinned = false                  // they pressed play, so moving the mouse away doesn't stop it
let audio = null
const fades = new WeakMap()         // each song fades by itself, so the last one can finish leaving

const listeners = new Set()
const set = (next) => {
  now = next
  hushSong(next.is === 'on' || next.is === 'loading')
  listeners.forEach((fn) => fn())
}
const listen = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

function glide(a, to, done) {
  clearInterval(fades.get(a))
  const fade = setInterval(() => {
    const gap = to - a.volume
    a.volume = Math.abs(gap) < 0.04 ? to : a.volume + gap * 0.25
    if (a.volume === to) { clearInterval(fade); done?.() }
  }, 25)
  fades.set(a, fade)
}

export function stopSnippet() {
  pinned = false
  if (audio) {
    const a = audio
    audio = null
    a.onended = a.onerror = null
    glide(a, 0, () => a.pause())
  }
  if (now.is !== 'off') set({ id: null, is: 'off' })
}

async function start(id) {
  if (now.id === id && (now.is === 'on' || now.is === 'loading')) return
  const keep = pinned
  stopSnippet()
  pinned = keep
  set({ id, is: 'loading' })
  // made right away and not after the download, or phones forget there was a tap
  const a = new Audio()
  const mine = () => now.id === id && now.is === 'loading'
  try {
    const res = await fetch(`/api/snippet?id=${id}`)
    const { url } = res.ok ? await res.json() : {}
    if (!mine()) return
    if (!url) return set({ id, is: 'none' })
    a.src = url
    a.volume = 0
    a.onended = stopSnippet
    a.onerror = () => { if (audio === a) stopSnippet() }
    await a.play()
    if (!mine()) return a.pause()
    audio = a
    set({ id, is: 'on' })
    glide(a, LOUD)
  } catch {
    if (mine()) stopSnippet()   // offline, or the browser wants a tap first
  }
}

onSoundChange(() => { if (!soundIsOn()) stopSnippet() })
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) stopSnippet() })

export const songId = (url) => /track\/([A-Za-z0-9]{22})/.exec(url || '')?.[1] || null

// hover goes on the whole song, press goes on its play button
export function useSnippet(id) {
  const state = useSyncExternalStore(listen, () => now)
  const wait = useRef(0)
  useEffect(() => () => {
    clearTimeout(wait.current)
    if (now.id === id) stopSnippet()
  }, [id])
  const hover = id ? {
    onPointerEnter: (e) => {
      if (e.pointerType !== 'mouse' || !soundIsOn() || pinned) return
      wait.current = setTimeout(() => start(id), 180)   // passing over it on the way somewhere doesn't count
    },
    onPointerLeave: () => {
      clearTimeout(wait.current)
      if (now.id === id && !pinned) stopSnippet()
    }
  } : {}
  const press = () => {
    clearTimeout(wait.current)
    if (pinned && now.id === id && now.is !== 'none') return stopSnippet()
    pinned = true
    start(id)
  }
  return { is: state.id === id && id ? state.is : 'off', hover, press }
}

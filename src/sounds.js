// Little sounds, made with ruido. Off until someone turns them on, and
// nothing is downloaded before that.
let on = false
try { on = localStorage.getItem('sound') === 'on' } catch { /* private mode */ }

let kit = null
const load = () => (kit ??= import('./soundkit').catch((e) => { kit = null; throw e }))
if (on) load().catch(() => {})

export const soundIsOn = () => on

// for things that keep playing, like the ds music. returns a way to stop listening
const listeners = new Set()
export function onSoundChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setSound(next) {
  on = next
  try { localStorage.setItem('sound', on ? 'on' : 'off') } catch { /* private mode */ }
  listeners.forEach((fn) => fn())
}

// the names are in soundkit.js
export function sound(name, how) {
  if (on) load().then((k) => on && k.playSound(name, how)).catch(() => {})
}

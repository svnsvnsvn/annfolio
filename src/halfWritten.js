// Posts I'm in the middle of. Every change goes to my private drawer so I can finish on another phone or computer.
// Whatever hasn't made it there yet waits on this one.
import { ask } from './deskService'

const SPOT = 'half-written-posts'
const OLD = 'half-written-post'

const read = () => { try { return JSON.parse(localStorage.getItem(SPOT)) || {} } catch { return {} } }
const write = (all) => { try { localStorage.setItem(SPOT, JSON.stringify(all)) } catch { /* it's only a backup */ } }

export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('')

// a picture that was only just added counts, but it stays here until the post is saved
const plain = ({ preview, ...p }) => p // eslint-disable-line no-unused-vars
export const isEmpty = (p) => !p.id && ![p.title, p.words, p.tags, p.alt].some((t) => t?.trim())

export function keepHere(key, p, at) {
  const all = read()
  all[key] = { key, at, p: plain(p) }
  write(all)
}

export function dropHere(key) {
  const all = read()
  delete all[key]
  write(all)
}

// returns the new version's time. if it changed on another one of my things, this copy gets its own spot so nothing's lost.
export async function send(key, p, at) {
  try {
    return { key, at: (await ask('half', { key, post: plain(p), since: at })).at }
  } catch (error) {
    if (error.status !== 409) throw error
    const mine = newKey()
    return { key: mine, at: (await ask('half', { key: mine, post: plain(p) })).at, copied: true }
  }
}

export async function throwOut(key) {
  dropHere(key)
  await ask('unhalf', { key })
}

// anything still waiting here goes up first
export async function sendWaiting() {
  try {
    const old = JSON.parse(localStorage.getItem(OLD))
    if (old && !isEmpty(old)) keepHere(newKey(), old)
    localStorage.removeItem(OLD)
  } catch { /* nothing from before */ }
  for (const { key, p, at } of Object.values(read())) {
    if (!isEmpty(p)) await send(key, p, at)
    dropHere(key)
  }
}

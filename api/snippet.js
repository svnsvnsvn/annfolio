// A 30 second snippet of a song I've been listening to, from deezer (spotify stopped giving them out).
// GET /api/snippet?id=<spotify track id> -> { url }, or { url: null } when there isn't one.
// It only answers for songs that are in my recent ones, so nobody can use it as their own jukebox.
import { getAccessToken } from './spotify-current.js'

const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[([].*?[)\]]/g, ' ').replace(/ - .*$/, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const get = async (url, headers) => {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(5000) })
  return res.ok && res.status !== 204 ? res.json() : null
}

async function mySong(id) {
  const token = await getAccessToken()
  if (!token) return null
  const me = 'https://api.spotify.com/v1/me/player/'
  const headers = { Authorization: `Bearer ${token}` }
  const [now, recent] = await Promise.all([get(`${me}currently-playing`, headers), get(`${me}recently-played?limit=10`, headers)])
  return [now?.item, ...(recent?.items || []).map((i) => i.track)].find((t) => t?.id === id) || null
}

// the exact recording if spotify says which one it is. otherwise the same name by the same person, or nothing.
export async function findSnippet(song) {
  const isrc = song.external_ids?.isrc
  if (/^[A-Z0-9]{12}$/i.test(isrc || '')) {
    const exact = await get(`https://api.deezer.com/track/isrc:${isrc}`)
    if (exact?.preview) return exact.preview
  }
  const who = plain(song.artists?.[0]?.name)
  const what = plain(song.name)
  if (!who || !what) return null
  const found = await get(`https://api.deezer.com/search?limit=15&q=${encodeURIComponent(`${song.artists[0].name} ${song.name.replace(/\s*[([].*$/, '')}`)}`)
  return found?.data?.find((t) => t.preview && plain(t.artist?.name) === who && plain(t.title) === what)?.preview || null
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'nope' })
  const id = String(req.query?.id || '')
  if (!/^[A-Za-z0-9]{22}$/.test(id)) return res.status(400).json({ error: 'nope' })
  try {
    const song = await mySong(id)
    if (!song) return res.status(404).json({ error: 'nope' })
    const url = await findSnippet(song)
    // deezer's links stop working after about 15 minutes, so don't keep one for longer than it lasts
    const ends = Number(/exp=(\d+)/.exec(url || '')?.[1]) || 0
    const keep = url ? Math.max(0, Math.min(600, ends - Math.floor(Date.now() / 1000) - 120)) : 3600
    res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${keep}`)
    return res.status(200).json({ url })
  } catch (error) {
    console.error('snippet:', error.message)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(502).json({ error: 'could not load' })
  }
}

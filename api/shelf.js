// What's on the shelves, for the ds on the life page.
// GET /api/shelf            -> { things: [...] }, only the ones that are up
// GET /api/shelf?pic=name   -> that picture, but only if its thing is up (or it's me looking)
import { forEveryone, glancePic, glanceThings, isMe, isSetUp, readThings } from './_lib/desk.js'

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'nope' })
  if (!isSetUp()) return res.status(200).json({ things: [] })
  try {
    const things = isMe(req) ? (await readThings()).things : await glanceThings()
    const up = things.filter((t) => !t.hidden)
    if (req.query?.pic === undefined) {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20')
      return res.status(200).json({ things: up.map(forEveryone) })
    }
    const name = String(req.query.pic)
    const shown = up.some((t) => t.pic === name)
    if (!name || (!shown && !(isMe(req) && things.some((t) => t.pic === name)))) return res.status(404).json({ error: 'nope' })
    const bytes = await glancePic(name)
    if (!bytes) return res.status(404).json({ error: 'nope' })
    res.setHeader('Content-Type', TYPES[name.split('.').pop()] || 'application/octet-stream')
    // hidden pictures never get kept by anyone in between
    res.setHeader('Cache-Control', shown ? 'public, max-age=3600, s-maxage=600' : 'private, no-store')
    return res.status(200).send(bytes)
  } catch (error) {
    console.error('shelf:', error.message)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(502).json({ error: 'could not load' })
  }
}

// The blog. Posts live in annfolio-private and get written on /desk.
// GET /api/blog            -> { posts: [...] }, newest first, no drafts
// GET /api/blog?pic=name   -> that picture, but only if its post is up (or it's me looking)
// GET /api/blog?feed       -> the same posts as rss. people reach it at /feed.xml (see vercel.json)
import { glancePic, glancePosts, inOrder, isMe, isSetUp, postForEveryone, readPosts } from './_lib/desk.js'
import { feed } from './_lib/feed.js'

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'nope' })
  try {
    const all = isSetUp() ? await (isMe(req) ? readPosts() : glancePosts()) : []
    const up = inOrder(all.filter((p) => !p.hidden))
    if (req.query?.pic !== undefined) {
      const name = String(req.query.pic)
      const shown = up.some((p) => p.pic === name)
      if (!name || (!shown && !(isMe(req) && all.some((p) => p.pic === name)))) return res.status(404).json({ error: 'nope' })
      const bytes = await glancePic(name, 'blog')
      if (!bytes) return res.status(404).json({ error: 'nope' })
      res.setHeader('Content-Type', TYPES[name.split('.').pop()] || 'application/octet-stream')
      res.setHeader('Cache-Control', shown ? 'public, max-age=3600, s-maxage=600' : 'private, no-store')
      return res.status(200).send(bytes)
    }
    if (req.query?.feed !== undefined) {
      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300')
      return res.status(200).send(feed(up))
    }
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20')
    return res.status(200).json({ posts: up.map(postForEveryone) })
  } catch (error) {
    console.error('blog:', error.message)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(502).json({ error: 'could not load' })
  }
}

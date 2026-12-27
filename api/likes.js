// The bears under a blog post. Everybody gets one per post.
// GET  /api/likes?post=slug          -> { counts: { love: 2 }, mine: 'love' }
// POST /api/likes { post, pick }     -> the same, after picking a bear. pick null takes it back
//
// Whoever presses one gets a cookie with a random number in it, and that's all that's kept about them.
import { randomBytes } from 'node:crypto'
import { cookie, cookies, likesKey, readPosts, redis, site, tooMany } from './_lib/desk.js'

const BEARS = ['love', 'yay', 'wow', 'haha', 'aw']
const YEAR = 31536000

// posts don't change often, so one look at them is good for a minute
let seen = { at: 0, posts: [] }
async function idOf(slug) {
  if (Date.now() - seen.at > 60000 || !seen.posts.some((p) => p.slug === slug && !p.hidden)) seen = { at: Date.now(), posts: await readPosts() }
  return seen.posts.find((p) => p.slug === slug && !p.hidden)?.id
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'nope' })
  const pressing = req.method === 'POST'
  if (pressing && (!site(req).origins.includes(req.headers.origin) || !String(req.headers['content-type']).startsWith('application/json'))) return res.status(403).json({ error: 'nope' })
  const { post, pick } = (pressing ? req.body : req.query) || {}
  if (typeof post !== 'string' || !/^[a-z0-9-]{1,80}$/.test(post) || (pressing && pick !== null && !BEARS.includes(pick))) return res.status(400).json({ error: 'nope' })
  try {
    if (pressing && await tooMany(req, 'like', 120)) return res.status(429).json({ error: 'the bears need a nap. try again later.' })
    const id = await idOf(post)
    if (!id) return res.status(404).json({ error: 'nope' })
    let who = cookies(req).bear
    if (!/^[\w-]{22}$/.test(who || '')) who = null
    if (pressing && !who && pick) {
      // somebody clearing their cookies over and over runs out of new ones
      if (await tooMany(req, 'bear', 20)) return res.status(429).json({ error: 'the bears need a nap. try again later.' })
      who = randomBytes(16).toString('base64url')
      res.setHeader('Set-Cookie', cookie('bear', who, YEAR))
    }
    const change = pressing && who ? [pick ? ['HSET', likesKey(id), who, pick] : ['HDEL', likesKey(id), who]] : []
    const out = await redis(...change, ['HVALS', likesKey(id)], ['HGET', likesKey(id), who || 'nobody'])
    const counts = {}
    for (const bear of out.at(-2) || []) counts[bear] = (counts[bear] || 0) + 1
    return res.status(200).json({ counts, mine: out.at(-1) || null })
  } catch (error) {
    console.error('likes:', error.message)
    return res.status(502).json({ error: "that didn't go through. try again." })
  }
}

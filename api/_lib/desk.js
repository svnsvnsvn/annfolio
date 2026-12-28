// Shared bits for the private page (/desk): who's allowed in, and where things are kept.
//
// Things live in the private repo annfolio-private: the shelves in shelf/things.json and shelf/pics/,
// blog posts in blog/posts.json and blog/pics/.
// Passkeys and one time challenges live in the same Upstash database as the visitor counter.
//
// Settings, in the Vercel dashboard:
//   PRIVATE_REPO_TOKEN  a fine grained GitHub token that can only touch annfolio-private (contents, read and write)
//   DESK_CODE           a long random code, 20 letters or more. it's asked for once, to add the first passkey
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const REPO = process.env.PRIVATE_REPO || 'svnsvnsvn/annfolio-private'
const GITHUB = process.env.GITHUB_API || 'https://api.github.com'
const DAYS = 14

export const KINDS = ['movies', 'shows', 'anime', 'misc']
export const SPOTS = ['now', 'always', 'done']

export async function redis(...commands) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('no database')
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  })
  if (!res.ok) throw new Error(`redis ${res.status}`)
  return (await res.json()).map((r) => {
    if (r.error) throw new Error(`redis ${r.error}`)
    return r.result
  })
}

export const isSetUp = () => Boolean(process.env.PRIVATE_REPO_TOKEN && (process.env.DESK_CODE || '').length >= 20)

/* who's asking */

// the live site only trusts its own address. preview links and local copies trust themselves.
export function site(req) {
  if (process.env.VERCEL_ENV === 'production') return { rpID: 'svn7svn.com', origins: ['https://svn7svn.com', 'https://www.svn7svn.com'] }
  const host = String(req.headers.host || '')
  return { rpID: host.split(':')[0], origins: [`https://${host}`, `http://${host}`] }
}

export const same = (a, b) => {
  const [x, y] = [a, b].map((s) => createHash('sha256').update(String(s)).digest())
  return timingSafeEqual(x, y)
}

const sign = (text) => createHmac('sha256', `desk session ${process.env.DESK_CODE}`).update(text).digest('base64url')

export const cookies = (req) => Object.fromEntries(String(req.headers.cookie || '').split(/; */).filter(Boolean).map((c) => {
  const at = c.indexOf('=')
  return [c.slice(0, at), c.slice(at + 1)]
}))

export const cookie = (name, value, seconds) => `${name}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`

export function signIn(res) {
  const body = `${Date.now() + DAYS * 864e5}.${randomBytes(12).toString('base64url')}`
  res.setHeader('Set-Cookie', [cookie('desk', `${body}.${sign(body)}`, DAYS * 86400), cookie('desk_try', '', 0)])
}

export const signOut = (res) => res.setHeader('Set-Cookie', cookie('desk', '', 0))

export function isMe(req) {
  if (!isSetUp()) return false
  const parts = (cookies(req).desk || '').split('.')
  if (parts.length !== 3 || !same(parts[2], sign(`${parts[0]}.${parts[1]}`))) return false
  return Number(parts[0]) > Date.now()
}

// a challenge can be used once and lasts five minutes
export async function keepChallenge(res, challenge, what) {
  const id = randomBytes(18).toString('base64url')
  await redis(['SET', `desk:try:${id}`, JSON.stringify({ challenge, what }), 'EX', '300'])
  res.setHeader('Set-Cookie', cookie('desk_try', id, 300))
}
export async function takeChallenge(req, what) {
  const id = cookies(req).desk_try
  if (!/^[\w-]{24}$/.test(id || '')) return null
  const [saved] = await redis(['GETDEL', `desk:try:${id}`])
  const found = saved && JSON.parse(saved)
  return found && found.what === what ? found.challenge : null
}

// true when someone has tried too many times this hour
export async function tooMany(req, what, limit) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  const key = `desk:tries:${what}:${createHmac('sha256', String(process.env.DESK_CODE)).update(ip).digest('hex').slice(0, 24)}`
  const [count] = await redis(['INCR', key], ['EXPIRE', key, '3600', 'NX'])
  return count > limit
}

export async function passkeys() {
  const [all] = await redis(['HVALS', 'desk:passkeys'])
  return (all || []).map((k) => JSON.parse(k))
}
export const savePasskey = (k) => redis(['HSET', 'desk:passkeys', k.id, JSON.stringify(k)])

/* where things are kept */

async function github(path, options = {}) {
  const res = await fetch(`${GITHUB}/repos/${REPO}/contents/${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.PRIVATE_REPO_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      // not svn7svn: github turns away anything that starts with svn, thinking it's subversion
      'User-Agent': 'annfolio',
      ...options.headers
    }
  })
  if (res.status === 404 && !options.method) return null
  if (!res.ok) throw Object.assign(new Error(`github ${res.status}`), { status: res.status })
  return res
}

async function readList(path) {
  const res = await github(path)
  if (!res) return { list: [], sha: undefined }
  const file = await res.json()
  return { list: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')), sha: file.sha }
}

// read, change, write. if something else saved in between, start over from the newest copy.
async function changeList(path, change, message) {
  for (let n = 0; ; n++) {
    const { list, sha } = await readList(path)
    const next = change(list)
    try {
      await github(path, { method: 'PUT', body: JSON.stringify({ message, sha, content: Buffer.from(`${JSON.stringify(next, null, 2)}\n`).toString('base64') }) })
      return next
    } catch (error) {
      if (error.status !== 409 && error.status !== 422) throw error
      if (n >= 2) throw error
    }
  }
}

export const readThings = async () => ({ things: (await readList('shelf/things.json')).list })
export const changeThings = (change, message) => changeList('shelf/things.json', change, message)
export const readPosts = async () => (await readList('blog/posts.json')).list
export const changePosts = (change, message) => changeList('blog/posts.json', change, message)

// for visitors: remember what was read for a little bit, so nobody can make me ask github over and over.
// long is how old it can be. a look that didn't work only counts for five seconds.
const BLINK = 5000
const seen = {}
function glance(path, long) {
  const was = seen[path]
  if (was && Date.now() - was.at < (was.broke ? BLINK : long)) return was.list
  const now = { at: Date.now(), list: readList(path).then((r) => r.list) }
  now.list.catch(() => { now.broke = true })
  seen[path] = now
  return now.list
}
export const glanceThings = (long = BLINK) => glance('shelf/things.json', long)
export const glancePosts = (long = BLINK) => glance('blog/posts.json', long)

// pictures never change once they're up, so the last few stay in memory
const album = new Map()
export async function glancePic(name, where = 'shelf') {
  const spot = `${where}/${name}`
  if (!album.has(spot)) {
    const bytes = await readPic(name, where)
    if (!bytes) return null
    album.set(spot, bytes)
    if (album.size > 30) album.delete(album.keys().next().value)
  }
  return album.get(spot)
}

// where is 'shelf' or 'blog'
export const savePic = (name, bytes, where = 'shelf') => github(`${where}/pics/${name}`, { method: 'PUT', body: JSON.stringify({ message: 'new picture', content: bytes.toString('base64') }) })

export async function readPic(name, where = 'shelf') {
  const res = await github(`${where}/pics/${name}`, { headers: { Accept: 'application/vnd.github.raw+json' } })
  return res && Buffer.from(await res.arrayBuffer())
}

export async function dropPic(name, where = 'shelf') {
  const res = await github(`${where}/pics/${name}`)
  if (!res) return
  const { sha } = await res.json()
  await github(`${where}/pics/${name}`, { method: 'DELETE', body: JSON.stringify({ message: 'cleaned up a picture', sha }) })
}

// what a visitor is allowed to know about a thing
export const forEveryone = ({ id, name, kind, spot, hearts, why, pic, look, at }) => ({ id, name, kind, spot, hearts, why, pic, look, at })

// newest first. two on the same day go by which was written last.
export const inOrder = (posts) => [...posts].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at)
export const postForEveryone = ({ slug, title, date, words, pic, alt, tags }) => ({ slug, title, date, words, pic, alt, tags: tags || [] })

// who pressed which bear on a post. one spot per person, so pressing another one only moves it.
export const likesKey = (id) => `blog:likes:${id}`

// posts that aren't saved yet, kept as they're being written so any of my phones and computers can finish them
const HALVES = 'desk:halves'
export async function readHalves() {
  const [all] = await redis(['HVALS', HALVES])
  return (all || []).map((h) => JSON.parse(h)).sort((a, b) => b.at - a.at)
}
export const dropHalf = (key) => redis(['HDEL', HALVES, key])

// since is the version this phone or computer last saw. if a newer one came from somewhere else, leave it alone.
export async function keepHalf(key, p, since) {
  const halves = await readHalves()
  const was = halves.find((h) => h.key === key)
  // the page can close before it hears back, then send the same words again. that's not a second copy.
  if (was && JSON.stringify(was.p) === JSON.stringify(p)) return was.at
  if (was && was.at !== since) return null
  if (!was && halves.length >= 30) throw new Error('too many half written posts')
  const at = Date.now()
  await redis(['HSET', HALVES, key, JSON.stringify({ key, at, p })])
  return at
}

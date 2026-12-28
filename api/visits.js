// Vercel serverless function for the visitor counter.
// GET /api/visits         -> { today, total } without counting
// GET /api/visits?hit=1   -> counts this visitor once per day, then returns { today, total }
//
// Storage is an Upstash Redis database, reached over its REST API (no extra packages).
// Connect one in the Vercel dashboard (Storage, then Upstash for Redis); Vercel then sets
// KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / _TOKEN) for you.
//
// Privacy: no IP address is stored. Each visit keeps only a one-way hash of
// (day + IP + salt) for two days, so the same visitor isn't counted twice in a day.
import { createHash, randomBytes } from 'node:crypto'

// the secret part of the hash. never a word that's written in here, since anybody can read this file.
const SALT = process.env.VISIT_SALT || process.env.DESK_CODE || randomBytes(16).toString('hex')

const TIMEZONE = 'America/New_York'

function today() {
  // YYYY-MM-DD in the site's time zone, so "today" rolls over at local midnight
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

async function redis(commands) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  })
  if (!res.ok) throw new Error(`redis ${res.status}`)
  return (await res.json()).map((r) => r.result)
}

export default async function handler(req, res) {
  const allowedOrigins = ['https://svn7svn.com', 'https://www.svn7svn.com', 'http://127.0.0.1:5173', 'http://localhost:5173']
  if (allowedOrigins.includes(req.headers.origin)) res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const day = today()
  const dayKey = `visits:day:${day}`
  const ua = (req.headers['user-agent'] || '').toLowerCase()
  const isBot = !ua || /bot|crawl|spider|slurp|preview|headless/.test(ua)

  try {
    let counted = false
    if (req.query?.hit && !isBot) {
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim()
      const who = createHash('sha256').update(`${day}|${ip}|${SALT}`).digest('hex').slice(0, 32)
      // SET ... NX succeeds only the first time this visitor shows up today
      const first = await redis([['SET', `visits:seen:${day}:${who}`, '1', 'NX', 'EX', '172800']])
      if (first === null) return res.status(200).json({ today: null, total: null, ready: false })
      counted = first[0] === 'OK'
    }
    const out = counted
      ? await redis([['INCR', 'visits:total'], ['INCR', dayKey], ['EXPIRE', dayKey, '259200']])
      : await redis([['GET', 'visits:total'], ['GET', dayKey]])
    if (out === null) return res.status(200).json({ today: null, total: null, ready: false })
    return res.status(200).json({ total: Number(out[0]) || 0, today: Number(out[1]) || 0, ready: true })
  } catch (error) {
    console.error('visit counter error:', error)
    return res.status(200).json({ today: null, total: null, ready: false })
  }
}

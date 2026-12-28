// The private page's back end. Every request is a POST with { do: '...' }.
// Getting in: a passkey (Face ID or a fingerprint). Adding the first one also needs DESK_CODE.
import { randomBytes } from 'node:crypto'
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server'
import { KINDS, SPOTS, changePosts, changeThings, dropHalf, dropPic, inOrder, isMe, isSetUp, keepChallenge, keepHalf, likesKey, passkeys, readHalves, readPosts, readThings, redis, same, savePasskey, savePic, signIn, signOut, site, takeChallenge, tooMany } from './_lib/desk.js'

const no = (status, error) => Object.assign(new Error(error), { say: error, status })

// only real jpg, png and webp pictures, going by what's inside and not what it's called
function picture(data) {
  const bytes = Buffer.from(String(data), 'base64')
  if (bytes.length > 1.5e6) throw no(413, 'that picture is too big')
  const type = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? 'jpg'
    : bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? 'png'
      : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null
  if (!type) throw no(400, "that doesn't look like a picture")
  return { bytes, type }
}

// where the picture sits in its frame. nothing saved means the middle.
function pose(look) {
  if (!look || ![look.x, look.y, look.zoom].every(Number.isFinite)) return undefined
  const keep = (n, lo, hi) => Math.round(Math.min(hi, Math.max(lo, n)) * 100) / 100
  return { x: keep(look.x, 0, 100), y: keep(look.y, 0, 100), zoom: keep(look.zoom, 1, 3) }
}

function tidy(t) {
  const name = String(t?.name ?? '').trim().slice(0, 80)
  if (!name) throw no(400, 'it needs a name')
  if (!KINDS.includes(t.kind) || !SPOTS.includes(t.spot)) throw no(400, "that doesn't fit anywhere")
  const hearts = typeof t.hearts === 'number' && Number.isInteger(t.hearts * 4) && t.hearts >= 0 && t.hearts <= 5 ? t.hearts : 0
  return { name, kind: t.kind, spot: t.spot, hearts, why: String(t.why ?? '').trim().slice(0, 600), hidden: t.hidden === true, look: pose(t.look) }
}

const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

function tidyPost(p) {
  const title = String(p?.title ?? '').trim().slice(0, 120)
  const words = String(p?.words ?? '').replace(/\r\n?/g, '\n').trim()
  if (!title) throw no(400, 'it needs a title')
  if (!words && p.hidden !== true) throw no(400, "there's nothing written yet. keep it as a draft for now.")
  if (words.length > 40000) throw no(413, "that's too long for one post. try splitting it in two.")
  if (!DAY.test(p.date || '')) throw no(400, 'it needs a date')
  return { title, words, date: p.date, alt: String(p.alt ?? '').trim().slice(0, 300), tags: tidyTags(p.tags), hidden: p.hidden === true }
}

// half written is allowed to be missing anything
const KEY = /^[a-z0-9]{12}$/
const tidyHalf = (p) => ({
  id: KEY.test(p?.id || '') ? p.id : undefined,
  title: String(p?.title ?? '').slice(0, 120), words: String(p?.words ?? '').slice(0, 40000), tags: String(p?.tags ?? '').slice(0, 200),
  alt: String(p?.alt ?? '').slice(0, 300), date: DAY.test(p?.date || '') ? p.date : '', hidden: p?.hidden === true,
  pic: /^[\w-]+\.(jpg|png|webp)$/.test(p?.pic || '') ? p.pic : ''
})

function tidyTags(tags) {
  const clean = (Array.isArray(tags) ? tags : []).map((t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim())
  return [...new Set(clean.filter(Boolean))].slice(0, 6)
}

// the end of the post's address, made from its title
function slugFor(title, id, taken) {
  const plain = title.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '') || id
  let slug = plain
  for (let n = 2; taken.has(slug); n++) slug = `${plain}-${n}`
  return slug
}

const open = {
  async status(req) {
    if (!isSetUp()) return { ready: false }
    return { ready: true, me: isMe(req), first: (await passkeys()).length === 0 }
  },

  async knock(req, res) {
    if (await tooMany(req, 'knock', 40)) throw no(429, 'too many tries. come back in an hour.')
    const keys = await passkeys()
    if (!keys.length) throw no(400, 'nobody has a key yet')
    const options = await generateAuthenticationOptions({ rpID: site(req).rpID, userVerification: 'required', allowCredentials: keys.map(({ id, transports }) => ({ id, transports })) })
    await keepChallenge(res, options.challenge, 'in')
    return { options }
  },

  async enter(req, res, { answer }) {
    const challenge = await takeChallenge(req, 'in')
    const key = challenge && (await passkeys()).find((k) => k.id === answer?.id)
    if (!key) throw no(401, "that didn't work. try again.")
    const { rpID, origins } = site(req)
    const { verified, authenticationInfo } = await verifyAuthenticationResponse({
      response: answer, expectedChallenge: challenge, expectedOrigin: origins, expectedRPID: rpID, requireUserVerification: true,
      credential: { id: key.id, publicKey: new Uint8Array(Buffer.from(key.publicKey, 'base64url')), counter: key.counter, transports: key.transports }
    }).catch(() => ({ verified: false }))
    if (!verified) throw no(401, "that didn't work. try again.")
    await savePasskey({ ...key, counter: authenticationInfo.newCounter })
    signIn(res)
    return { me: true }
  },

  // a new key needs the code when there are none yet. after that, only someone already in can add one.
  async cut(req, res, { code }) {
    const keys = await passkeys()
    if (keys.length ? !isMe(req) : (await tooMany(req, 'code', 8)) || !same(code || '', process.env.DESK_CODE)) throw no(401, "that's not the code")
    const options = await generateRegistrationOptions({
      rpName: 'svn7svn', rpID: site(req).rpID, userName: 'seven', userID: new Uint8Array(Buffer.from('seven')), attestationType: 'none',
      excludeCredentials: keys.map(({ id, transports }) => ({ id, transports })),
      authenticatorSelection: { residentKey: 'required', userVerification: 'required' }
    })
    await keepChallenge(res, options.challenge, keys.length ? 'another' : 'first')
    return { options }
  },

  async keep(req, res, { answer }) {
    const keys = await passkeys()
    if (keys.length && !isMe(req)) throw no(401, 'sign in first')
    const challenge = await takeChallenge(req, keys.length ? 'another' : 'first')
    if (!challenge) throw no(401, 'that took too long. try again.')
    const { rpID, origins } = site(req)
    const { verified, registrationInfo } = await verifyRegistrationResponse({
      response: answer, expectedChallenge: challenge, expectedOrigin: origins, expectedRPID: rpID, requireUserVerification: true
    }).catch(() => ({ verified: false }))
    if (!verified) throw no(401, "that didn't work. try again.")
    const { id, publicKey, counter, transports } = registrationInfo.credential
    await savePasskey({ id, publicKey: Buffer.from(publicKey).toString('base64url'), counter, transports })
    signIn(res)
    return { me: true }
  },

  async leave(_req, res) {
    signOut(res)
    return { me: false }
  }
}

const mine = {
  async list() {
    return { things: (await readThings()).things }
  },

  async save(_req, _res, { thing, picture: data }) {
    const clean = tidy(thing)
    const id = /^[a-z0-9]{12}$/.test(thing.id || '') ? thing.id : null
    let pic
    if (data) {
      const { bytes, type } = picture(data)
      pic = `${randomBytes(9).toString('hex')}.${type}`
      await savePic(pic, bytes)
    }
    let old
    const saved = { id: id || randomBytes(6).toString('hex'), ...clean }
    const things = await changeThings((all) => {
      const was = all.find((t) => t.id === id)
      if (id && !was) throw no(404, "that one isn't here anymore")
      old = pic && was?.pic
      Object.assign(saved, { at: was?.at || Date.now(), pic: pic || was?.pic || '' })
      return was ? all.map((t) => (t.id === id ? saved : t)) : [saved, ...all]
    }, id ? 'fixed something on my shelf' : 'added something to my shelf').catch(async (error) => {
      if (pic) await dropPic(pic).catch(() => {})
      throw error
    })
    if (old) await dropPic(old).catch(() => {})
    return { things, saved }
  },

  async remove(_req, _res, { id }) {
    let gone
    const things = await changeThings((all) => {
      gone = all.find((t) => t.id === id)
      return all.filter((t) => t.id !== id)
    }, 'took something down')
    if (gone?.pic) await dropPic(gone.pic).catch(() => {})
    return { things }
  },

  async posts() {
    const [all, halves] = await Promise.all([readPosts(), readHalves()])
    const posts = inOrder(all)
    const likes = posts.length ? await redis(...posts.map((p) => ['HLEN', likesKey(p.id)])).catch(() => []) : []
    return { posts, halves, likes: Object.fromEntries(posts.map((p, i) => [p.id, likes[i] || 0])) }
  },

  async half(_req, _res, { key, post, since }) {
    if (!KEY.test(key || '')) throw no(400, 'nope')
    const at = await keepHalf(key, tidyHalf(post), since)
    if (!at) throw no(409, 'this one changed somewhere else')
    return { at }
  },

  async unhalf(_req, _res, { key }) {
    if (KEY.test(key || '')) await dropHalf(key)
    return {}
  },

  async post(_req, _res, { post, picture: data, noPicture, half }) {
    const clean = tidyPost(post)
    const id = /^[a-z0-9]{12}$/.test(post.id || '') ? post.id : null
    let pic
    if (data) {
      const { bytes, type } = picture(data)
      pic = `${randomBytes(9).toString('hex')}.${type}`
      await savePic(pic, bytes, 'blog')
    }
    let old
    const saved = { id: id || randomBytes(6).toString('hex'), ...clean }
    const posts = await changePosts((all) => {
      const was = all.find((p) => p.id === id)
      if (id && !was) throw no(404, "that one isn't here anymore")
      old = (pic || noPicture) && was?.pic
      // once a post has been up its address never changes, so links to it keep working
      const out = was?.out || !clean.hidden
      const slug = was?.out ? was.slug : slugFor(clean.title, saved.id, new Set(all.filter((p) => p.id !== id).map((p) => p.slug)))
      Object.assign(saved, { slug, out, at: was?.at || Date.now(), pic: pic || (noPicture ? '' : was?.pic) || '' })
      return was ? all.map((p) => (p.id === id ? saved : p)) : [saved, ...all]
    }, clean.hidden ? 'saved a draft' : id ? 'fixed up a post' : 'wrote a new post').catch(async (error) => {
      if (pic) await dropPic(pic, 'blog').catch(() => {})
      throw error
    })
    if (old) await dropPic(old, 'blog').catch(() => {})
    if (KEY.test(half || '')) await dropHalf(half).catch(() => {})
    return { posts: inOrder(posts), saved }
  },

  async unpost(_req, _res, { id }) {
    let gone
    const posts = await changePosts((all) => {
      gone = all.find((p) => p.id === id)
      return all.filter((p) => p.id !== id)
    }, 'took a post down')
    if (gone?.pic) await dropPic(gone.pic, 'blog').catch(() => {})
    if (gone) await redis(['DEL', likesKey(gone.id)]).catch(() => {})
    return { posts: inOrder(posts) }
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  if (req.method !== 'POST') return res.status(405).json({ error: 'nope' })
  // other websites can't talk to this one, even from her own browser
  if (!site(req).origins.includes(req.headers.origin) || !String(req.headers['content-type']).startsWith('application/json')) return res.status(403).json({ error: 'nope' })
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const act = Object.hasOwn(open, body.do) ? open[body.do] : Object.hasOwn(mine, body.do) ? mine[body.do] : null
    if (!act) throw no(400, 'nope')
    if (act !== open.status && !isSetUp()) throw no(503, 'not set up yet')
    if (Object.hasOwn(mine, body.do) && !isMe(req)) throw no(401, 'sign in first')
    return res.status(200).json(await act(req, res, body))
  } catch (error) {
    if (error.say) return res.status(error.status).json({ error: error.say })
    console.error('desk:', error.message)
    return res.status(500).json({ error: "something broke on my side. nothing was lost, so try again." })
  }
}

// Poke me while I'm asleep in the banner and my dream bubble swells. Poke again and it splits into
// little ones that carry part of the page away. It's a different part every time, and the seventh
// time it's the cat. Bubbles can be thrown, and popping one drops its thing back where it lives.
//
//   const d = dream(wrap)   // wrap is the .sleepy-wrap in the banner
//   d.poke()
//   d.destroy()             // puts everything back
import { sound } from './sounds'

const $$ = (s, r) => [...r.querySelectorAll(s)]
const TAU = Math.PI * 2
const PX = 3 // I'm pixel art, so my bubbles are too
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)
const outBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
const either = () => Math.random() - 0.5

// what the bubbles can take
const HAULS = {
  pictures: '.box .inner > img, .hello, .chars img, .ruffle, .np-hero',
  words: '.hi > span, .nav a',
  days: '.cal td span:not(:empty), .cal th, .dig',
  titles: '.logo span, .subname, .bar > span',
  blinkies: '.blinkies img, .imood, .peek > picture > img, .cotd button',
  works: '.works img, .friends img, .np-disc, .np-keys > *'
}
// what gets knocked around when the big one goes
const LOOSE = '.cols .box, .shelf-row .box, .peek > picture, .friends img, .works a, .chars figure, .blinkies img, .logo span'
// little bubbles pop high and big ones pop low, all on the same five notes (C D E G A)
const NOTES = [-12, -9, -7, -5, -2, 0, 3, 5, 7, 10, 12]
const noteFor = (r) => NOTES[clamp(Math.round((70 - r) / 5), 0, NOTES.length - 1)]

// the order lives out here so changing pages doesn't start it over
let order = []
let took = ''
function nextHaul(room) {
  for (;;) {
    if (!order.length) {
      order = Object.keys(HAULS).map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
      if (order[0] === took) order.push(order.shift())
      order.push('cat')
    }
    took = order.shift()
    // the smaller pages don't have everything. there are always titles
    if (took === 'cat' ? document.querySelector('.neko') : $$(HAULS[took], room).length > 4) return took
  }
}

// words are measured by their letters, not by the whole line they sit on
const isText = (el) => !/^(IMG|DIV|BUTTON)$/.test(el.tagName) && !!el.textContent.trim()
function measure(el) {
  if (!isText(el)) return el.getBoundingClientRect()
  const range = document.createRange()
  range.selectNodeContents(el)
  return range.getBoundingClientRect()
}

// a copy that looks the same outside of its box
const KEEP = ['width', 'height', 'objectFit', 'objectPosition', 'padding', 'border', 'borderRadius', 'background', 'position', 'inset', 'boxSizing', 'overflow', 'color', 'alignItems', 'justifyContent', 'imageRendering']
function bake(from, to, top = true) {
  const cs = getComputedStyle(from)
  for (const k of KEEP) if (!top || (k !== 'position' && k !== 'inset')) to.style[k] = cs[k]
  if (!top) Object.assign(to.style, { display: cs.display, margin: cs.margin })
  ;[...from.children].forEach((c, i) => bake(c, to.children[i], false))
}
function copyOf(el, r) {
  const cs = getComputedStyle(el), clone = el.cloneNode(true), box = document.createElement('div')
  const size = { width: `${r.width}px`, height: `${r.height}px` }
  bake(el, clone)
  Object.assign(clone.style, { ...size, margin: 0, transform: 'none', visibility: 'visible', boxSizing: 'border-box', font: cs.font, letterSpacing: cs.letterSpacing })
  if (isText(el)) Object.assign(clone.style, { display: 'block', whiteSpace: 'nowrap', padding: 0, border: 0, background: 'none', textAlign: 'center', lineHeight: size.height })
  clone.removeAttribute('id')
  clone.removeAttribute('href')
  box.className = 'held'
  Object.assign(box.style, { ...size, display: 'none' })
  box.append(clone)
  return box
}

export function dream(wrap) {
  const room = wrap.closest('.room')
  const her = wrap.querySelector('.sleepy-me')
  const drawn = $$('.dream', wrap) // the two bubbles I drew
  const isDark = () => room.classList.contains('dark')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const big = { stage: 'asleep', t: 0, r: 0, x: 0, y: 0 }
  const jump = { s: 0, v: 0 }
  const mouse = { x: 0, y: 0, on: false }
  let W = 0, H = 0, raf = 0, last = 0, clock = 0
  let layer = null, canvas = null, p = null
  let show = null, bits = [], bodies = []

  // ---------- drawing
  function fit() {
    W = document.documentElement.clientWidth
    H = innerHeight
    if (!canvas) return
    canvas.width = Math.ceil(W / PX)
    canvas.height = Math.ceil(H / PX)
    canvas.style.width = `${canvas.width * PX}px`
    canvas.style.height = `${canvas.height * PX}px`
  }
  const line = () => (isDark() ? '#D3D3DA' : '#8A959C')
  const wobble = (a, t, k) => 1 + k * (Math.sin(a * 2 + t * 7) * 0.6 + Math.sin(a * 3 - t * 9) * 0.4)
  function dot(x, y, a, q, s = 1) {
    p.fillRect(Math.round(x / PX + Math.cos(a) * q), Math.round(y / PX + Math.sin(a) * q), s, s)
  }
  function ring(x, y, r, t, k, thick = 1) {
    p.beginPath()
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, q = r * wobble(a, t, k) / PX
      p.lineTo(x / PX + Math.cos(a) * q, y / PX + Math.sin(a) * q)
    }
    p.fillStyle = isDark() ? 'rgba(190,205,245,.14)' : 'rgba(206,232,244,.2)'
    p.fill()
    p.fillStyle = line()
    const n = Math.max(24, Math.ceil(r / PX * TAU * 1.3))
    for (let j = 0; j < thick; j++) for (let i = 0; i < n; i++) dot(x, y, i / n * TAU, r * wobble(i / n * TAU, t, k) / PX - j)
    if (r <= 16) return
    // one chunky shine, top left
    p.fillStyle = '#fff'
    const m = Math.ceil(r / PX * 0.9)
    for (let j = 0; j < (r > 60 ? 2 : 1); j++) for (let i = 0; i < m; i++) {
      const a = -2.75 + i / m * 0.75
      dot(x, y, a, r * 0.8 * wobble(a, t, k) / PX - j)
    }
  }
  // the outline of a popped bubble flies apart
  function shatter(x, y, r, power) {
    const n = clamp(Math.round(r / 5), 7, 34)
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + Math.random() * 0.2
      const v = () => (120 + Math.random() * 260) * power
      bits.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * v(), vy: Math.sin(a) * v(), t: 0, life: 0.28 + Math.random() * 0.3, s: r > 60 ? 3 : 1 + (Math.random() < 0.5), c: line() })
    }
  }
  function drawBits(dt) {
    bits = bits.filter((b) => (b.t += dt) < b.life)
    for (const b of bits) {
      b.vx *= 1 - 3 * dt
      b.vy = b.vy * (1 - 3 * dt) + 500 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      p.fillStyle = b.c
      dot(b.x, b.y, 0, 0, b.t > b.life * 0.6 ? Math.max(1, b.s - 1) : b.s)
    }
  }

  // ---------- the boxes are on springs
  function gather() {
    for (const b of bodies) b.el.style.transform = ''
    bodies = $$(LOOSE, room).map((el) => {
      const r = el.getBoundingClientRect()
      return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2, big: el.matches('.box'), x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, live: false, wait: -1 }
    })
  }
  function kick(b, vx, vy, va) {
    b.vx += vx
    b.vy += vy
    b.va += va
    b.live = true
  }
  function shock(x, y) {
    for (const b of bodies) {
      if (b.cy > H + 300 || b.cy < -300) continue
      const dx = b.cx - x, dy = b.cy - y, d = Math.hypot(dx, dy) || 1
      b.wait = d / 2100
      b.push = [dx / d, dy / d, (b.big ? 390 : 250) * clamp(1.25 - d / 1900, 0.35, 1)]
    }
  }
  function moveBodies(dt) {
    for (const b of bodies) {
      if (b.wait >= 0 && (b.wait -= dt) < 0) {
        const [x, y, f] = b.push
        kick(b, x * f, y * f - 90, either() * f * (b.big ? 0.12 : 0.5))
      }
      if (!b.live) continue
      const k = b.big ? 190 : 240, c = b.big ? 9 : 10
      for (const [at, v] of [['x', 'vx'], ['y', 'vy'], ['a', 'va']]) {
        b[v] += (-k * b[at] - c * b[v]) * dt
        b[at] += b[v] * dt
      }
      if (Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.a) < 0.12 && Math.abs(b.vx) + Math.abs(b.vy) < 3) Object.assign(b, { x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, live: false })
      b.el.style.transform = b.live ? `translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotate(${b.a.toFixed(2)}deg)` : ''
    }
  }

  // ---------- the little bubbles
  function split(x, y) {
    const phone = W < 720, haul = nextHaul(room), cap = phone ? 44 : 66
    const cat = haul === 'cat' ? document.querySelector('.neko') : null
    const list = []
    let idle = 0, popping = 0

    function add(el, r, R) {
      const a = -Math.PI * (0.15 + 0.95 * Math.random())
      const fits = r ? Math.hypot(r.width, r.height) / 2 + 5 : 1
      const box = el && copyOf(el, r), hit = document.createElement('div')
      hit.className = 'grab'
      Object.assign(hit.style, { width: `${R * 2}px`, height: `${R * 2}px`, display: 'none' })
      if (box) layer.append(box)
      layer.append(hit)
      const o = {
        el, box, hit, R, r0: r, w: r ? r.width : 0, h: r ? r.height : 0,
        fits: el ? Math.min(isText(el) ? 1.9 : 1, (R - 4) / fits) : 1, k: 0,
        x, y, sx: x, sy: y, a: 0, vx: 0, vy: 0, va: either() * 50,
        bend: [Math.cos(a) * 260, Math.sin(a) * 260], spot: [R + Math.random() * (W - 2 * R), R + Math.random() * (H * 0.8 - 2 * R)],
        is: 'fetching', t: -list.length * 0.02, trip: 0.42 + Math.random() * 0.2, ph: Math.random() * 9, held: null
      }
      hold(o)
      list.push(o)
    }

    function pop(o) {
      if (o.is !== 'up') return
      Object.assign(o, { is: 'falling', t: 0, sx: o.x, sy: o.y, a0: o.a, held: null })
      // it stays a moment longer so the tap doesn't land on a link underneath
      setTimeout(() => o.hit.remove(), 400)
      shatter(o.x, o.y, o.R, 0.8)
      sound('bubble', { pitch: noteFor(o.R) })
    }

    // press and move to throw one, press and let go to pop it
    function hold(o) {
      const h = o.hit
      h.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        if (o.is !== 'up') return
        idle = 0
        h.setPointerCapture(e.pointerId)
        o.held = { x: e.clientX, y: e.clientY, dx: o.x - e.clientX, dy: o.y - e.clientY, far: 0, vx: 0, vy: 0, at: e.timeStamp }
      })
      h.addEventListener('pointermove', (e) => {
        const g = o.held
        if (!g) return
        idle = 0
        const dt = Math.max(4, e.timeStamp - g.at) / 1000, mx = e.clientX - g.x, my = e.clientY - g.y
        Object.assign(g, { vx: lerp(g.vx, mx / dt, 0.45), vy: lerp(g.vy, my / dt, 0.45), far: g.far + Math.hypot(mx, my), x: e.clientX, y: e.clientY, at: e.timeStamp })
      })
      h.addEventListener('pointerup', (e) => {
        const g = o.held
        if (!g) return
        o.held = null
        if (g.far < 8) { pop(o); return }
        const moving = e.timeStamp - g.at < 90
        o.vx = moving ? clamp(g.vx, -2200, 2200) : 0
        o.vy = moving ? clamp(g.vy, -2200, 2200) : 0
      })
      h.addEventListener('pointercancel', () => { o.held = null })
    }

    if (cat) {
      // he gets the best bubble and the rest come up empty
      add(cat, cat.getBoundingClientRect(), phone ? 50 : 62)
      for (let i = 1; i < (phone ? 16 : 30); i++) add(null, null, 14 + Math.random() ** 2 * 34)
    } else {
      // whatever is closest to the screen, until it's full enough
      let space = W * H * (phone ? 0.32 : 0.4)
      const off = (r) => Math.max(0, r.top - H, -r.bottom)
      const things = $$(HAULS[haul], room).map((el) => ({ el, r: measure(el) })).filter((o) => o.r.width > 0).sort((a, b) => off(a.r) - off(b.r))
      for (const { el, r } of things) {
        const bigger = isText(el) ? (phone ? 1.25 : 1.75) : 1
        const R = clamp((Math.hypot(r.width, r.height) / 2 + 5) * bigger, haul === 'days' ? (phone ? 20 : 30) : 22, cap)
        if ((space -= 4 * R * R) < 0) break
        add(el, r, R)
      }
    }
    shock(x, y)

    function float(o, dt) {
      o.k = Math.min(1, o.k + dt * 5)
      if (o.held) {
        o.vx = (o.held.x + o.held.dx - o.x) * 22
        o.vy = (o.held.y + o.held.dy - o.y) * 22
      } else {
        o.vx += Math.sin(clock * 0.9 + o.ph) * 34 * dt
        o.vy += (Math.cos(clock * 0.8 + o.ph * 2) * 34 - 12) * dt
        const drag = 1 - (Math.hypot(o.vx, o.vy) > 60 ? 1.5 : 0.1) * dt
        o.vx *= drag
        o.vy *= drag
        // the edges of the screen bounce
        const edge = (at, v, end) => {
          if (o[at] < o.R) o[v] = o[at] < o.R - 14 ? Math.abs(o[v]) * 0.75 + 20 : o[v] + 900 * dt
          else if (o[at] > end - o.R) o[v] = o[at] > end - o.R + 14 ? -Math.abs(o[v]) * 0.75 - 20 : o[v] - 900 * dt
        }
        edge('x', 'vx', W)
        if (o.y < H - o.R || o.t > 1.2) edge('y', 'vy', H)
        if (mouse.on) {
          const dx = o.x - mouse.x, dy = o.y - mouse.y, d = Math.hypot(dx, dy) || 1
          if (d < o.R + 22 && d > o.R * 0.8) {
            o.vx += dx / d * 700 * dt
            o.vy += dy / d * 700 * dt
          }
        }
      }
      // and they knock into each other
      for (const q of list) {
        if (q === o || q.is !== 'up') continue
        const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy) || 1, over = o.R + q.R - d
        if (over <= 0) continue
        const f = over * (q.held ? 160 : 40) * (q.R / o.R) * dt
        o.vx += dx / d * f
        o.vy += dy / d * f
      }
      o.x += o.vx * dt
      o.y += o.vy * dt
      o.va += (clamp(o.vx, -500, 500) * 0.12 - o.va - o.a * 1.4) * dt
      o.a += o.va * dt
      ring(o.x, o.y, o.R, clock + o.ph, 0.03 + Math.min(0.07, Math.hypot(o.vx, o.vy) / 16000))
      o.hit.style.transform = `translate(${o.x - o.R}px,${o.y - o.R}px)`
    }

    function land(o) {
      const { y } = o
      giveBack(o)
      if (y > -20 && y < H) sound('land')
      const b = bodies.find((q) => q.el === o.el) || bodies.find((q) => q.big && q.el.contains(o.el))
      if (b) kick(b, 0, b.big ? 90 : 190, either() * (b.big ? 14 : 120))
    }
    function giveBack(o) {
      o.is = 'home'
      if (o.box) o.box.remove()
      if (o.el) o.el.style.visibility = ''
    }

    function step(dt) {
      idle += dt
      for (const o of list) {
        o.t += dt
        if (o.t < 0 || o.is === 'home') continue
        // its thing isn't on the page anymore
        if (o.el && !o.el.isConnected) { giveBack(o); o.hit.remove(); continue }
        if (o.el && o.is !== 'up') o.r0 = measure(o.el)
        const [hx, hy] = o.el ? [o.r0.left + o.r0.width / 2, o.r0.top + o.r0.height / 2] : o.spot

        if (o.is === 'fetching') {
          // things past the edge of the screen are met at the edge
          const u = clamp(o.t / o.trip, 0, 1), e = smooth(u), arc = Math.sin(u * Math.PI)
          o.x = lerp(o.sx, hx, e) + o.bend[0] * arc
          o.y = lerp(o.sy, clamp(hy, -o.R * 2, H + o.R * 2), e) + o.bend[1] * arc
          ring(o.x, o.y, lerp(7, o.R, e), clock + o.ph, 0.05)
          if (u === 1) {
            Object.assign(o, { is: 'up', t: 0, vx: either() * 300 + (W / 2 - o.x) * (0.3 + Math.random() * 0.9), vy: o.el ? -330 - Math.random() * 260 - (hy > H ? 160 + Math.random() * H * 0.9 : 0) : -80 })
            o.hit.style.display = ''
            if (o.el) {
              o.box.style.display = ''
              o.el.style.visibility = 'hidden'
            }
          }
        } else if (o.is === 'up') float(o, dt)
        else {
          // popped, so it drops back to where it lives
          if (!o.el) { o.is = 'home'; continue }
          const u = clamp(o.t / 0.55, 0, 1), e = smooth(u)
          o.x = lerp(o.sx, hx, e)
          o.y = lerp(o.sy, hy, u * u) - Math.sin(u * Math.PI) * 60 * (1 - u)
          o.a = lerp(o.a0, 0, e)
          o.k = 1 - e
          if (u === 1) { land(o); continue }
        }
        if (!o.el) continue
        if (o.el === cat) o.box.firstChild.style.backgroundPosition = cat.style.backgroundPosition // he keeps running in there
        o.box.style.transform = `translate(${o.x - o.w / 2}px,${o.y - o.h / 2}px) rotate(${o.a}deg) scale(${lerp(1, o.fits, o.k)})`
      }
      // left alone for a while, they pop by themselves
      if (idle > 12 && (popping -= dt) <= 0) {
        const up = list.filter((o) => o.is === 'up' && !o.held)
        if (up.length) pop(up[Math.floor(Math.random() * up.length)])
        popping = 0.07
      }
      return list.every((o) => o.is === 'home')
    }
    return { step, popAll: () => { idle = 99 }, giveBack: () => list.forEach(giveBack) }
  }

  // ---------- the big one over my head
  function spotFor(r) {
    const s = drawn[1].getBoundingClientRect()
    return [clamp(s.left + s.width / 2 - r * 0.78, r + 6, W - r - 6), Math.max(s.top + s.height / 2 - r * 0.86, r * 0.75)]
  }
  function drawBig() {
    const strain = big.stage === 'strain', full = W < 720 ? 40 : 58
    const u = clamp(big.t / 0.42, 0, 1)
    const r = strain ? full * (1 + 0.42 * u * u) : lerp(11, full, outBack(clamp(big.t / 0.45, 0, 1)))
    const [x, y] = spotFor(r), [sx, sy] = spotFor(0)
    Object.assign(big, { x, y, r })
    ring(x, y, r, clock * (strain ? 3 : 1), strain ? 0.03 + 0.07 * u : 0.03 + 0.07 * Math.exp(-big.t * 4), 2)
    ring(sx, sy, 7, clock, 0)
    if (strain && u === 1) {
      Object.assign(big, { stage: 'gone', t: 0 })
      jump.v = 3.1
      sound('burst')
      gather()
      shatter(x, y, r, 1.7)
      show = split(x, y)
    } else if (!strain && big.t > 9) Object.assign(big, { stage: 'back', t: 0 }) // nobody poked again
  }
  const hideDrawn = (v) => drawn.forEach((d) => { d.style.visibility = v ? 'hidden' : '' })

  function tick(now) {
    const dt = Math.min(0.034, (now - last) / 1000)
    last = now
    clock += dt
    big.t += dt
    p.clearRect(0, 0, canvas.width, canvas.height)
    jump.v += (-260 * jump.s - 11 * jump.v) * dt
    jump.s += jump.v * dt
    her.style.transform = `scale(${1 + Math.max(0, -jump.s) * 0.5},${1 + Math.max(0, jump.s)})`
    moveBodies(dt)
    if (big.stage === 'swell' || big.stage === 'strain') drawBig()
    if (show && show.step(dt)) {
      show = null
      Object.assign(big, { stage: 'back', t: 0 })
    }
    if (big.stage === 'back' && big.t > 0.5) {
      big.stage = 'asleep'
      hideDrawn(false)
      for (const d of drawn) {
        d.classList.remove('regrow')
        void d.offsetWidth
        d.classList.add('regrow')
      }
    }
    drawBits(dt)
    if (big.stage === 'asleep' && !bits.length && !bodies.some((b) => b.live)) stop()
    else raf = requestAnimationFrame(tick)
  }

  // nothing runs until someone pokes me, and nothing is left behind after
  const onMove = (e) => Object.assign(mouse, { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' && !e.buttons })
  const onKey = (e) => { if (e.key === 'Escape' && show) show.popAll() }
  // the big bubble can be poked too
  const onClick = (e) => {
    if (big.stage !== 'swell' || wrap.contains(e.target) || Math.hypot(e.clientX - big.x, e.clientY - big.y) > big.r + 6) return
    e.preventDefault()
    e.stopPropagation()
    poke()
  }
  function start() {
    canvas = document.createElement('canvas')
    canvas.className = 'dream-px'
    layer = document.createElement('div')
    layer.className = 'room dream-held'
    for (const el of [layer, canvas]) el.setAttribute('aria-hidden', 'true')
    document.body.append(layer, canvas)
    p = canvas.getContext('2d')
    fit()
    addEventListener('resize', fit)
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('keydown', onKey)
    document.addEventListener('click', onClick, true)
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  function stop() {
    cancelAnimationFrame(raf)
    removeEventListener('resize', fit)
    removeEventListener('pointermove', onMove)
    removeEventListener('keydown', onKey)
    document.removeEventListener('click', onClick, true)
    if (show) show.giveBack()
    for (const b of bodies) b.el.style.transform = ''
    if (layer) { layer.remove(); canvas.remove() }
    her.style.transform = ''
    hideDrawn(false)
    layer = canvas = show = null
    bits = []
    bodies = []
    Object.assign(big, { stage: 'asleep', t: 0 })
    Object.assign(jump, { s: 0, v: 0 })
  }

  function poke() {
    if (calm.matches) return
    if (!layer) start()
    if (show) show.popAll()
    else if (big.stage === 'asleep' || big.stage === 'back') {
      Object.assign(big, { stage: 'swell', t: 0 })
      jump.v = 1.5
      hideDrawn(true)
      sound('swell')
    } else if (big.stage === 'swell') {
      Object.assign(big, { stage: 'strain', t: 0 })
      jump.v = 1.1
      sound('swell', { pitch: 5 })
    }
  }

  return { poke, popAll: () => show && show.popAll(), destroy: stop }
}

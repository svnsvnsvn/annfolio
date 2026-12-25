// Neko, the desktop cat from the 80s. He chases the mouse, then scratches, yawns and naps when it stops.
// The drawings are the originals by Kenji Gotoh, which are public domain.
//
//   import { neko } from './neko.js'
//   const cat = neko()      // cat.destroy() sends him home

const SIZE = 32
// column and row of each drawing on the sheet
const FRAMES = {
  sit: [[3, 3]], alert: [[7, 3]], yawn: [[3, 2]], scratch: [[5, 0], [6, 0]], lick: [[7, 0]], sleep: [[2, 0], [2, 1]],
  e: [[3, 0], [3, 1]], se: [[5, 1], [5, 2]], s: [[6, 3], [7, 2]], sw: [[5, 3], [6, 1]],
  w: [[4, 2], [4, 3]], nw: [[1, 0], [1, 1]], n: [[1, 2], [1, 3]], ne: [[0, 2], [0, 3]]
}
const DIRS = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne']

export function neko({ sprite = '/img/pixels/neko.png', scale = 2, speed = 190, gap = 46, wakeAt = 90 } = {}) {
  const px = SIZE * scale
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.className = 'neko'
  el.style.cssText = `position:fixed;left:0;top:0;width:${px}px;height:${px}px;z-index:9999;pointer-events:none;` +
    `background:url("${sprite}") 0 0/${px * 8}px ${px * 4}px no-repeat;image-rendering:pixelated`
  document.body.appendChild(el)

  // x, y is the middle of the cat. He starts the visit asleep in the corner.
  let x = innerWidth - px * 0.7, y = innerHeight - px * 0.6
  let tx = x, ty = y, state = 'sleep', since = performance.now(), last = since, raf = 0, shown = ''

  const go = (s, now = performance.now()) => { state = s; since = now }

  function show(name, beat = 0) {
    const [col, row] = FRAMES[name][beat % FRAMES[name].length]
    const key = `${col},${row},${Math.round(x)},${Math.round(y)}`
    if (key === shown) return
    shown = key
    el.dataset.state = state
    el.style.backgroundPosition = `${-col * px}px ${-row * px}px`
    el.style.transform = `translate(${Math.round(x - px / 2)}px,${Math.round(y - px / 2)}px)`
  }

  function step(now) {
    raf = requestAnimationFrame(step)
    const dt = Math.min(now - last, 60) / 1000
    last = now
    const t = Math.max(0, now - since)
    const dx = tx - x, dy = ty - y, dist = Math.hypot(dx, dy)
    const beat = (ms) => Math.floor(t / ms)

    if (state !== 'run' && state !== 'alert' && dist > wakeAt) go('alert', now)

    if (state === 'alert') {
      show('alert')
      if (now - since > (dist > 400 ? 220 : 380)) go(dist > gap ? 'run' : 'sit', now)
    } else if (state === 'run') {
      // stop a little short, so he never sits on the thing being clicked
      if (dist <= gap) { go('sit', now); return }
      const move = Math.min(speed * dt * (dist > 500 ? 1.5 : 1), dist - gap + 0.5)
      x += (dx / dist) * move
      y += (dy / dist) * move
      show(DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8], beat(130))
    } else if (state === 'sit') {
      show('sit')
      if (t > 5200) go('lick', now)
    } else if (state === 'lick') {
      show(beat(260) % 2 ? 'lick' : 'sit')
      if (t > 1560) go('scratch', now)
    } else if (state === 'scratch') {
      show('scratch', beat(170))
      if (t > 1700) go('yawn', now)
    } else if (state === 'yawn') {
      show('yawn')
      if (t > 900) go('sleep', now)
    } else {
      show('sleep', beat(900))
    }
  }

  const onMove = (e) => { tx = e.clientX; ty = e.clientY }
  // poke him and he perks up
  const onDown = (e) => {
    const onCat = Math.abs(e.clientX - x) < px * 0.45 && Math.abs(e.clientY - y) < px * 0.45
    if (onCat && !e.target.closest?.('a,button,input,textarea,select,label,summary')) go('alert')
    onMove(e)
  }
  const onResize = () => {
    x = Math.min(x, innerWidth - px / 2); y = Math.min(y, innerHeight - px / 2)
    tx = Math.min(tx, innerWidth); ty = Math.min(ty, innerHeight)
    if (still.matches) show('sleep')
  }

  // people who ask for less motion get a cat who stays asleep
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const begin = () => {
    cancelAnimationFrame(raf)
    if (still.matches) { go('sleep'); show('sleep') } else { last = performance.now(); raf = requestAnimationFrame(step) }
  }
  still.addEventListener('change', begin)
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerdown', onDown, { passive: true })
  addEventListener('resize', onResize)
  begin()

  return {
    el,
    destroy() {
      cancelAnimationFrame(raf)
      still.removeEventListener('change', begin)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('resize', onResize)
      el.remove()
    }
  }
}

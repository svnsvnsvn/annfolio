// The words the shelves use. The things themselves live in annfolio-private and
// get added on /desk, so there's nothing to edit by hand here.
export const kinds = ['movies', 'shows', 'anime', 'misc']
export const spots = { now: 'right now', always: 'always going back to', done: 'finished' }

// the ds flips through these with its a and y buttons
export const shelves = [['all', 'everything'], ['now', spots.now], ['always', spots.always], ...kinds.map((k) => [k, k])]

const order = { now: 0, always: 1, done: 2 }
export const onShelf = (things, shelf) => things
  .filter((t) => shelf === 'all' || t.kind === shelf || t.spot === shelf)
  .sort((a, b) => order[a.spot] - order[b.spot] || b.at - a.at)

export const picOf = (t) => t.preview || (t.pic ? `/api/shelf?pic=${encodeURIComponent(t.pic)}` : '')

// how many quarters of heart number i are full when it got n hearts
export const quarters = (n, i) => Math.max(0, Math.min(4, Math.round((n - i + 1) * 4)))

// where a picture sits in its frame: x and y go from 0 to 100, and zoom from 1 to 3
export const middle = { x: 50, y: 50, zoom: 1 }
export const posed = (look) => {
  const { x, y, zoom } = look || middle
  return { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, transform: zoom > 1 ? `scale(${zoom})` : undefined }
}

// the same things in words, for anyone listening instead of looking
const parts = ['', ' and a quarter', ' and a half', ' and three quarters']
export const heartWords = (n) => {
  const whole = Math.floor(n)
  const part = parts[Math.round((n - whole) * 4) % 4]
  return whole ? `${whole}${part}` : part.replace(' and ', '')
}
export const outLoud = (t) => [t.name, `${t.kind}, ${spots[t.spot]}`, t.hearts ? `${heartWords(t.hearts)} out of 5 hearts` : '', t.why].filter(Boolean).join('. ')

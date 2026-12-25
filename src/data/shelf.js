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

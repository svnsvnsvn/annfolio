import { heartWords, picOf, posed, quarters } from '../../data/shelf'

// 9 by 9 pixel pictures, one per shelf
const pictures = {
  all: '###.###..|#.#.#.#..|###.###..|.........|###.###..|#.#.#.#..|###.###..',
  now: '..#####..|.#..#..#.|#...#...#|#...#...#|#...###.#|#.......#|#.......#|.#.....#.|..#####..',
  always: '.##...##.|#..#.#..#|#...#...#|#.......#|#.......#|.#.....#.|..#...#..|...#.#...|....#....',
  movies: '#########|##.##.##.|#########|#.......#|#..#....#|#..##...#|#..#....#|#.......#|#########',
  shows: '..#...#..|...#.#...|#########|#.......#|#.......#|#.......#|#.......#|#########|.#.....#.',
  anime: '....#....|....#....|...###...|#########|.#######.|..#####..|..#####..|.##...##.|.#.....#.',
  music: '...######|...######|...#....#|...#....#|...#....#|.###..###|####.####|####.####|.##...##.',
  misc: '...###...|...#.#...|...#.#...|####.####|#.......#|####.####|...#.#...|...#.#...|...###...'
}

export function Pix({ name }) {
  const off = name === 'all' ? 1 : 0
  const d = pictures[name].split('|').flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `M${x + off} ${y + off}h1v1h-1z` : ''))).join('')
  return <svg className="s-pix" viewBox="0 0 9 9" aria-hidden="true"><path d={d} /></svg>
}

export function Arrow({ left }) {
  return <svg className="s-pix" viewBox="0 0 8 8" aria-hidden="true"><path d={left ? 'M5 0h2v8H5V7H4V6H3V5H2V3h1V2h1V1h1z' : 'M1 0h2v1h1v1h1v1h1v2H5v1H4v1H3v1H1z'} /></svg>
}

// hearts fill up a corner at a time, like the ones in zelda
const shape = 'M2 0h3v1h2V0h3v1h1v1h1v3h-1v1h-1v1H9v1H8v1H7v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1z'
const corners = ['', 'inset(0 50% 50% 0)', 'inset(0 50% 0 0)', 'polygon(0 0,50% 0,50% 50%,100% 50%,100% 100%,0 100%)', 'none']

export function Heart({ full = 0 }) {
  return (
    <svg className="s-heart" viewBox="0 0 12 10" aria-hidden="true">
      <path d={shape} />
      {full > 0 && <path className="on" d={shape} style={{ clipPath: corners[full] }} />}
    </svg>
  )
}

export function Hearts({ n }) {
  if (!n) return null
  return <span className="s-hearts" role="img" aria-label={`${heartWords(n)} out of 5 hearts`}>{[1, 2, 3, 4, 5].map((i) => <Heart key={i} full={quarters(n, i)} />)}</span>
}

// its picture, or its name on some fabric when it doesn't have one
export function Art({ thing }) {
  if (thing.kind === 'music') return <span className="s-art fab-music"><Pix name="music" /></span>
  const pic = picOf(thing)
  return <span className={`s-art fab-${thing.kind}`}>{pic ? <img src={pic} alt="" draggable="false" style={posed(thing.look)} /> : <b>{thing.name || 'its name'}</b>}</span>
}

// the little furniture, from artwork.neocities.org (credited on /credits). it holds still for anyone who asked for less motion.
export const Gif = ({ name }) => (
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcSet={`/img/ds/${name}.png`} />
    <img src={`/img/ds/${name}.gif`} alt="" draggable="false" />
  </picture>
)

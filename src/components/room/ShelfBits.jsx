import { picOf } from '../../data/shelf'

// 9 by 9 pixel pictures, one per shelf
const pictures = {
  all: '###.###..|#.#.#.#..|###.###..|.........|###.###..|#.#.#.#..|###.###..',
  now: '..#####..|.#..#..#.|#...#...#|#...#...#|#...###.#|#.......#|#.......#|.#.....#.|..#####..',
  always: '.##...##.|#..#.#..#|#...#...#|#.......#|#.......#|.#.....#.|..#...#..|...#.#...|....#....',
  movies: '#########|##.##.##.|#########|#.......#|#..#....#|#..##...#|#..#....#|#.......#|#########',
  shows: '..#...#..|...#.#...|#########|#.......#|#.......#|#.......#|#.......#|#########|.#.....#.',
  anime: '....#....|....#....|...###...|#########|.#######.|..#####..|..#####..|.##...##.|.#.....#.',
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

export function Heart({ on, i = 0 }) {
  return <svg className={on ? 's-heart on' : 's-heart'} style={{ '--i': i }} viewBox="0 0 9 8" aria-hidden="true"><path d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" /></svg>
}

export function Hearts({ n }) {
  if (!n) return null
  return <span className="s-hearts" role="img" aria-label={`${n} out of 5 hearts`}>{[1, 2, 3, 4, 5].map((i) => <Heart key={i} on={i <= n} i={i} />)}</span>
}

// its picture, or its name on some fabric when it doesn't have one
export function Art({ thing }) {
  const pic = picOf(thing)
  return <span className={`s-art fab-${thing.kind}`}>{pic ? <img src={pic} alt="" /> : <b>{thing.name || 'its name'}</b>}</span>
}

// the little furniture, from artwork.neocities.org (credited in the footer). it holds still for anyone who asked for less motion.
export const Gif = ({ name }) => (
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcSet={`/img/ds/${name}.png`} />
    <img src={`/img/ds/${name}.gif`} alt="" draggable="false" />
  </picture>
)

// Seven's shelves: anime, shows, movies, games and books each get their own.
// Edit this file by hand to add or move things. A shelf with nothing on it is hidden.
//
// Each item:
//   title:  the name
//   status: 'now', 'done' or 'next'
//   when:   optional few words, like 'ep 4 of 12', 'finished 2026.11' or 'chapter 3'
//   rating: optional, a number from the scale below (only for things you finished)
//   cover:  optional, a picture in public/img, like '/img/covers/frieren.jpg'
//   note:   optional, a sentence or two of your thoughts

// Your rating scale. Rename these however you like (these are only a starting point)
export const ratingScale = {
  5: 'would rewatch forever (˶ˆᗜˆ˵)',
  4: 'loved it (๑˃ᴗ˂)ﻭ',
  3: 'pretty good (・ω・)',
  2: 'meh (－‸ლ)',
  1: 'not for me (╥﹏╥)'
}

// how each status is labelled on a shelf, per kind of thing
export const statusWords = {
  anime: { now: 'watching', done: 'finished', next: 'up next' },
  shows: { now: 'watching', done: 'finished', next: 'up next' },
  movies: { now: 'watching', done: 'watched', next: 'want to see' },
  games: { now: 'playing', done: 'beat it', next: 'up next' },
  books: { now: 'reading', done: 'read', next: 'to read' }
}

export const shelves = [
  { kind: 'anime', jp: 'アニメ', items: [
    { title: 'anime title', status: 'now', when: 'ep 4 of 12' },
    { title: 'anime title', status: 'next' }
  ] },
  { kind: 'shows', jp: 'ドラマ', items: [
    { title: 'show title', status: 'done', when: 'finished 2026.11', rating: 4, note: '(sample) a sentence or two of your thoughts.' }
  ] },
  { kind: 'movies', jp: '映画', items: [
    { title: 'movie title', status: 'done', when: 'watched 2026.11', rating: 3 },
    { title: 'movie title', status: 'next' }
  ] },
  { kind: 'games', jp: 'ゲーム', items: [
    { title: 'GTA San Andreas', status: 'now' }
  ] },
  { kind: 'books', jp: '本', items: [] }
]

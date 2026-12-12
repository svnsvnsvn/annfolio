// Seven's watch and play list. Edit this file by hand to add or move things.
//
// Each item:
//   kind:   'anime', 'show', 'movie', 'game' or anything else you like
//   title:  the name
//   status: a few words, like 'ep 4 of 12' or 'finished 2026.11' (or '' for none)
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

export const watchGroups = [
  { name: 'watching and playing now', items: [
    { kind: 'game', title: 'GTA San Andreas', status: 'playing' },
    { kind: 'anime', title: 'anime title', status: 'ep 4 of 12' }
  ] },
  { name: 'finished lately', items: [
    { kind: 'show', title: 'show title', status: 'finished 2026.11', rating: 4, note: '(sample) a sentence or two of your thoughts.' },
    { kind: 'movie', title: 'movie title', status: 'watched 2026.11', rating: 3 }
  ] },
  { name: 'up next', items: [
    { kind: 'anime', title: 'anime title', status: '' },
    { kind: 'movie', title: 'movie title', status: '' }
  ] }
]

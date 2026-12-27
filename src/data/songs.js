// What's on the ds's music cartridge. The files are in public/songs, and /credits lists everybody.
export const songs = [
  { file: 'cutie-pie', name: 'cutie pie', by: 'francisleemusic' },
  { file: 'blueberries', name: 'blueberries', by: 'viktor kraus' },
  { file: 'two-left-socks', name: 'two left socks', by: 'congusbongus' },
  { file: 'buy-something', name: 'buy something!', by: 'cleytonkauffman' }
]

// it sits on the shelf like everything else
export const cartridge = (k) => ({ id: 'music', kind: 'music', name: songs[k].name, by: songs[k].by })

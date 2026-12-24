// one color a day, in order, then it starts over
export const colors = [
  ['bubblegum', '#E795AB'], ['melon soda', '#8FD3A5'], ['sleepy navy', '#34467A'], ['butter yellow', '#F2D46B'],
  ['taro milk', '#B9A5D0'], ['brown bunny', '#8A5F50'], ['ramune', '#9FD5E3'], ['strawberry milk', '#F6C6CF'],
  ['matcha', '#A8B878'], ['blueberry jam', '#5A5F95'], ['peach ring', '#F5B59B'], ['hydrangea', '#9DB1DC'],
  ['lemon tart', '#F5E08A'], ['red bean', '#8C4A54'], ['mint chip', '#A9D9C5'], ['lavender soap', '#C9BBE3'],
  ['guava', '#EE9A97'], ['rainy day', '#8E9DB5'], ['madeline', '#EBCB8B'], ['grape candy', '#9C82BE'],
  ['powder blue', '#A9C4E4'], ['pistachio', '#BFCB8F'], ['cotton candy', '#F3B6D3'], ['hot cocoa', '#6D473D'],
  ['seafoam', '#9CCFC0'], ['sakura', '#F4CBD6'], ['night gingham', '#3A4570'], ['vanilla', '#F6ECD2'],
  ['sage', '#93A86A'], ['rainbow sherbet', '#F7B98B'], ['iris', '#8D8FD0']
]

const toHsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2
  if (!d) return [0, 0, l]
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l]
}

const toHex = ([h, s, l]) => {
  const f = (n) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase()
}

// friends of a color: two neighbors on the color wheel and the one straight across
export const friends = (hex) => {
  const [h, s, l] = toHsl(hex)
  return [-35, 35, 180].map((turn) => toHex([(h + turn + 360) % 360, s, l]))
}

// changes at midnight wherever the visitor is
export const colorFor = (date) => {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)
  const [name, hex] = colors[day % colors.length]
  return { name, hex }
}

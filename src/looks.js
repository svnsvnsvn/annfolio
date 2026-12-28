// Fun things to do to words in a post: {wavy: hello} or {rainbow bonefish: hello}.
// Used by the reader in markdown.js and by the buttons on /desk.
export const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink']
export const EFFECTS = ['rainbow', 'wavy', 'shaky', 'highlight', 'bonefish', 'big', 'small']
const ALL = [...COLORS, ...EFFECTS]
const START = /^\{([a-z]+(?: [a-z]+)*): ?/

// what's in the braces at the start of text, or null if it's just a brace
export function lookAt(text) {
  const open = START.exec(text)
  if (!open) return null
  const names = open[1].split(' ')
  if (!names.every((n) => ALL.includes(n))) return null
  for (let i = open[0].length, deep = 1; i < text.length; i++) {
    if (text[i] === '{') deep += 1
    if (text[i] === '}') deep -= 1
    if (!deep) return { names, words: text.slice(open[0].length, i), raw: text.slice(0, i + 1) }
  }
  return null
}
const wrap = (names, words) => (names.length ? `{${names.join(' ')}: ${words}}` : words)

// adds a look, or takes it off if it's already there. a new color replaces the old one.
function flipLook(name, words) {
  const has = lookAt(words)
  if (!has || has.raw !== words) return wrap([name], words)
  if (has.names.includes(name)) return wrap(has.names.filter((n) => n !== name), has.words)
  const color = (n) => COLORS.includes(n) || n === 'rainbow'
  return wrap([...has.names.filter((n) => !(color(n) && color(name))), name], has.words)
}

const MARKS = { bold: '**', italic: '*', struck: '~~' }
function flipMark(mark, words) {
  const on = words.length > 2 * mark.length && words.startsWith(mark) && words.endsWith(mark) && !(mark === '*' && words.startsWith('**') && !words.startsWith('***'))
  return on ? words.slice(mark.length, -mark.length) : mark + words + mark
}

// the dash on a list and the > on a quote stay outside
const LINE = /^(\s*(?:(?:[-*+]|\d+[.)]|>|#{1,6})\s+)*)(.*?)(\s*)$/

// what the page should say after pressing a button, and what should be highlighted
export function press(name, text, from, to) {
  let [a, b] = [from, to]
  if (name === 'heading') {
    a = text.lastIndexOf('\n', a - 1) + 1
    b = text.indexOf('\n', b) < 0 ? text.length : text.indexOf('\n', b)
    const line = text.slice(a, b)
    const now = /^#{1,6} /.test(line) ? line.replace(/^#{1,6} /, '') : `## ${line || 'heading'}`
    return { a, b, now, from: a + (line ? now.length : 3), to: a + now.length }
  }
  while (a < b && /\s/.test(text[a])) a += 1
  while (b > a && /\s/.test(text[b - 1])) b -= 1
  if (name === 'link') {
    const words = text.slice(a, b) || 'words'
    const now = `[${words}](https://)`
    return { a, b, now, from: a + words.length + 3, to: a + now.length - 1 }
  }
  const mark = MARKS[name]
  // highlighting only the words still finds the look around them
  if (b > a) {
    if (mark && text.slice(a - mark.length, a) === mark && text.slice(b, b + mark.length) === mark && !(mark === '*' && text[a - 2] === '*' && text[a - 3] !== '*')) { a -= mark.length; b += mark.length }
    else if (!mark) {
      const before = /\{[a-z ]+: ?$/.exec(text.slice(0, a))
      if (before && lookAt(text.slice(before.index))?.raw.length === b + 1 - before.index) { a = before.index; b += 1 }
    }
  }
  const flip = (words) => (mark ? flipMark(mark, words) : flipLook(name, words))
  if (a === b) {
    const now = flip('words')
    const at = a + now.indexOf('words')
    return { a, b, now, from: at, to: at + 5 }
  }
  const now = text.slice(a, b).split('\n').map((line) => { const [, dash, words, end] = LINE.exec(line); return words ? dash + flip(words) + end : line }).join('\n')
  return { a, b, now, from: a, to: a + now.length }
}

// Reads the markdown in my posts. The blog and the rss feed both use this, so they always say the same thing.
// make(tag, props, kids) builds one piece, so it can come out as react or as plain html.
// html typed into a post just shows up as words. nothing in here ever runs.
import { Marked } from 'marked'
import { lookAt } from './looks.js'

const reader = new Marked({
  gfm: true,
  breaks: true,
  extensions: [{
    name: 'look',
    level: 'inline',
    start: (src) => { const at = src.indexOf('{'); return at < 0 ? undefined : at },
    tokenizer(src) {
      const look = lookAt(src)
      return look ? { type: 'look', raw: look.raw, names: look.names, tokens: this.lexer.inlineTokens(look.words) } : undefined
    }
  }]
})

const safe = (href) => (/^(https?:\/\/|mailto:|\/(?!\/))/i.test(href || '') ? href : null)
const bare = (href) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/^mailto:/, '').replace(/\/$/, '')

export function readPost(words, make) {
  const all = (tokens) => (tokens || []).map(one).flat().filter((x) => x !== null)

  function one(t) {
    const kids = () => all(t.tokens)
    switch (t.type) {
      case 'space': case 'def': return null
      case 'paragraph': return make('p', {}, kids())
      // the title of the post is already the big one, so these start a step down
      case 'heading': return make(t.depth < 3 ? 'h3' : 'h4', {}, kids())
      case 'blockquote': return make('blockquote', {}, kids())
      case 'code': return make('pre', { tabIndex: 0 }, [make('code', {}, [t.text])])
      case 'hr': return make('hr', {}, null)
      case 'list': return make(t.ordered ? 'ol' : 'ul', t.ordered && t.start > 1 ? { start: t.start } : {}, t.items.map((i) => make('li', {}, all(i.tokens))))
      case 'checkbox': return t.checked ? '☑ ' : '☐ '
      case 'table': {
        const row = (cells, tag) => make('tr', {}, cells.map((c) => make(tag, {}, all(c.tokens))))
        return make('table', {}, [make('thead', {}, [row(t.header, 'th')]), make('tbody', {}, t.rows.map((r) => row(r, 'td')))])
      }
      case 'strong': return make('strong', {}, kids())
      // faces like (*^▽^*) and one little ~ aren't markdown
      case 'em': return /[a-z0-9]/i.test(t.text) ? make('em', {}, kids()) : t.raw
      case 'del': return t.raw.startsWith('~~') ? make('del', {}, kids()) : t.raw
      case 'codespan': return make('code', {}, [t.text])
      case 'look': return make('look', { names: t.names }, kids())
      case 'br': return make('br', {}, null)
      case 'link': case 'image': {
        const href = safe(t.href)
        if (!href) return t.raw
        const plain = t.type === 'link' && t.raw === t.text
        return make('a', { href }, plain ? [bare(t.text)] : t.type === 'image' ? [t.text || bare(t.href)] : kids())
      }
      case 'escape': return t.text
      case 'text': return t.tokens ? kids() : t.text
      case 'html': return t.block ? make('p', {}, [t.raw.trim()]) : t.raw
      default: return t.raw
    }
  }
  return all(reader.lexer(words))
}

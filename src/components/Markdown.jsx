import { Children, cloneElement, createElement, isValidElement } from 'react'
import { readPost } from '../markdown'

// words that move get cut into letters. a screen reader gets them in one piece.
function letters(kids) {
  let n = 0
  const cut = (text, k) => (
    <span key={k}>
      <span className="t-said">{text}</span>
      <span className="t-cut" aria-hidden="true">
        {text.split(/(\s+)/).map((word, w) => (/^\s*$/.test(word) ? word : <span key={w} className="t-word">{Array.from(word).map((c) => { n += 1; return <span key={n} style={{ '--n': n }}>{c}</span> })}</span>))}
      </span>
    </span>
  )
  // bold words and other looks inside get cut too, but not the ones that already move
  const all = (list) => Children.toArray(list).map((kid, k) => {
    if (typeof kid === 'string') return cut(kid, `t${k}`)
    if (!isValidElement(kid) || kid.type === 'code' || !kid.props.children || /t-(wavy|shaky)/.test(kid.props.className || '')) return kid
    return cloneElement(kid, {}, ...all(kid.props.children))
  })
  return all(kids)
}

// counting up gives every piece its own key
function Markdown({ words }) {
  let n = 0
  return readPost(words, (tag, props, kids) => {
    n += 1
    if (tag === 'look') {
      const moves = props.names.includes('wavy') || props.names.includes('shaky')
      const span = (names, inside) => createElement('span', { key: n, className: names.map((name) => `t-${name}`).join(' ') }, ...inside)
      // a rainbow and a highlight are both backgrounds, so they each need their own piece
      if (!moves && props.names.includes('rainbow') && props.names.includes('highlight')) return span(props.names.filter((x) => x !== 'rainbow'), [span(['rainbow'], kids)])
      return span(props.names, moves ? letters(kids) : kids)
    }
    const away = tag === 'a' && !props.href.startsWith('/') ? { target: '_blank', rel: 'noreferrer' } : {}
    return createElement(tag, { key: n, ...props, ...away }, ...(kids || []))
  })
}

export default Markdown

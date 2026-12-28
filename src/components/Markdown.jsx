import { createElement } from 'react'
import { readPost } from '../markdown'

// counting up gives every piece its own key
function Markdown({ words }) {
  let n = 0
  return readPost(words, (tag, props, kids) => {
    const away = tag === 'a' && !props.href.startsWith('/') ? { target: '_blank', rel: 'noreferrer' } : {}
    n += 1
    return createElement(tag, { key: n, ...props, ...away }, ...(kids || []))
  })
}

export default Markdown

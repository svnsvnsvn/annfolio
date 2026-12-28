// What a post says. The markdown reader only gets loaded once there's a post to read.
import { Suspense, lazy } from 'react'

const Markdown = lazy(() => import('./Markdown'))

function PostWords({ words }) {
  return <div className="words"><Suspense fallback={<p className="words-wait">{words}</p>}><Markdown words={words} /></Suspense></div>
}

export default PostWords

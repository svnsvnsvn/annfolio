import { useEffect, useRef, useState } from 'react'

// one line of text. if it's too long for its spot it slides by and comes back around,
// like the songs on an old ipod. if it fits it stays still.
function Slide({ children: text }) {
  const box = useRef(null)
  const words = useRef(null)
  const [far, setFar] = useState(0) // how long the words are, or 0 when they fit

  useEffect(() => {
    const measure = () => {
      const w = words.current.getBoundingClientRect().width
      setFar(w > box.current.getBoundingClientRect().width + 0.5 ? w : 0)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current)
    watch.observe(words.current)
    return () => watch.disconnect()
  }, [text])

  return (
    <span className="slide" ref={box}>
      {/* a new name gets a new line, so an old one can't be left behind */}
      <span key={text} className={far ? 'slide-go' : undefined} style={far ? { animationDuration: `${2.5 + far / 26}s` } : undefined}>
        <span ref={words}>{text}</span>
        {far > 0 && <span className="slide-again" aria-hidden="true">{text}</span>}
      </span>
    </span>
  )
}

export default Slide

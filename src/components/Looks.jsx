import { COLORS, EFFECTS, press } from '../looks'

const letters = (word) => Array.from(word).map((c, n) => <span key={n} style={{ '--n': n }}>{c}</span>)

// every button looks like what it does. highlight some words and press one, and press it again to take it off.
function Looks({ page, onWords }) {
  const go = (name) => {
    const el = page.current
    const { a, b, now, from, to } = press(name, el.value, el.selectionStart, el.selectionEnd)
    el.focus()
    el.setSelectionRange(a, b)
    // typing it in like this keeps undo working
    if (!document.execCommand('insertText', false, now)) onWords(el.value.slice(0, a) + now + el.value.slice(b))
    requestAnimationFrame(() => el.setSelectionRange(from, to))
  }
  const one = (name, look) => (
    <button key={name} type="button" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => go(name)}>{look}</button>
  )
  return (
    <div className="w-looks" role="toolbar" aria-label="make words fun">
      {one('bold', <b>bold</b>)}{one('italic', <i>italic</i>)}{one('struck', <s>struck</s>)}{one('heading', <span className="w-h">heading</span>)}{one('link', <span className="w-a">link</span>)}
      {EFFECTS.map((name) => one(name, <span className={`t-${name}`}>{name === 'wavy' || name === 'shaky' ? <><span className="t-said">{name}</span><span className="t-cut" aria-hidden="true">{letters(name)}</span></> : name}</span>))}
      {COLORS.map((name) => one(name, <span className={`t-${name}`}>{name}</span>))}
    </div>
  )
}

export default Looks

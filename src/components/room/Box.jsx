// says is what screen readers hear when the title isn't in english.
// level 1 is the page's own box (its main heading); every other box title is a level 2 heading
function Box({ title, children, className = '', innerClass = '', innerStyle, level = 2, says }) {
  const H = level === 1 ? 'h1' : 'h2'
  return (
    <div className={`box ${className}`}>
      <H className="bar" aria-label={says}><span>{title}</span></H>
      <div className={`inner ${innerClass}`} style={innerStyle}>{children}</div>
    </div>
  )
}

export default Box

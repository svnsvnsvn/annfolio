function Box({ title, children, className = '', innerClass = '', innerStyle }) {
  return (
    <div className={`box ${className}`}>
      <div className="bar"><span>{title}</span></div>
      <div className={`inner ${innerClass}`} style={innerStyle}>{children}</div>
    </div>
  )
}

export default Box

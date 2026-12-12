// The yellow "under construction" strip, with a line of text under it
function Wip({ children }) {
  return (
    <>
      <div className="wip">⚒ under construction ⚒</div>
      {children && <p style={{ margin: '0 0 4px' }}>{children}</p>}
    </>
  )
}

export default Wip

// The yellow "under construction" strip, with a line of text under it
function Wip({ children }) {
  return (
    <>
      <div className="wip"><span aria-hidden="true">⚒</span> under construction <span aria-hidden="true">⚒</span></div>
      {children && <p style={{ margin: '0 0 4px' }}>{children}</p>}
    </>
  )
}

export default Wip

// svn7svn.com/ann is the link for resumes and applications. It opens simple mode,
// then the address bar goes back to the normal one. Works on inner pages too (/ann/works/posy).
export function openFrontDoor() {
  const { pathname, search, hash } = window.location
  const match = pathname.match(/^\/ann(\/.*)?$/i)
  if (!match) return
  localStorage.setItem('viewMode', 'simple')
  window.history.replaceState(null, '', (match[1] || '/') + search + hash)
}

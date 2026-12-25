// Puts keyboards and screen readers at the start of a page (or one of its sections), so they know where they landed.
// Nothing changes on screen.
export function goTo(hash) {
  const main = document.querySelector('main')
  const place = (hash && document.getElementById(hash.slice(1))) || main
  const spot = place?.querySelector('h1, h2') || place
  if (!spot) return
  spot.setAttribute('tabindex', '-1')
  spot.focus({ preventScroll: true })
}

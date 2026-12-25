import { goTo } from '../goTo'

// the first stop for anyone on a keyboard or screen reader: straight past the menu. hidden until it's tabbed to
function SkipLink() {
  const skip = (e) => {
    e.preventDefault()
    goTo()
    document.querySelector('main')?.scrollIntoView()
  }
  return <a className="skip" href="#main" onClick={skip}>skip to the page</a>
}

export default SkipLink

// kaomoji are for eyes only. read out loud (or in braille) they're a string of random symbols, so screen readers skip them.
const Kao = ({ children }) => <span aria-hidden="true">{children}</span>

export default Kao

// What a post says. An empty line starts a new paragraph, and web addresses turn into links.
const LINK = /(https?:\/\/[^\s<>"]*[^\s<>".,!?;:)\]'])/

function PostWords({ words }) {
  return words.split(/\n{2,}/).map((p, k) => (
    <p key={k} className="post-p">
      {p.split(LINK).map((bit, i) => (i % 2 ? <a key={i} href={bit} target="_blank" rel="noreferrer">{bit.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> : bit))}
    </p>
  ))
}

export default PostWords

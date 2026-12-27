import { Link, useParams } from 'react-router-dom'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Kao from '../../components/room/Kao'
import { notes, wip } from '../../data/site'
import Wip from '../../components/room/Wip'
import NotFound from './NotFound'

export function NotesList() {
  return (
    <Box level={1} title="blog" innerClass="log">
      <Crumb trail={[{ label: 'blog' }]} />
      {wip.notes && <Wip>my blog is still being written. check back soon <Kao>(｡•̀ᴗ-)✧</Kao></Wip>}
      {!wip.notes && notes.map((n) => (
        <div key={n.slug}><b>{n.d}</b>{n.t} <Link className="open" to={`/blog/${n.slug}`}>read more »</Link></div>
      ))}
      {!wip.notes && (
        <div className="rss-row">
          {/* a plain link, not a router Link: the feed is a file, not a page of the app */}
          <a className="rss" href="/feed.xml" title="follow my blog in a feed reader">rss</a> follow my blog in any feed reader
        </div>
      )}
      <div style={{ clear: 'both', border: 0, padding: 0 }} />
    </Box>
  )
}

function Note() {
  const { slug } = useParams()
  const i = notes.findIndex((n) => n.slug === slug)
  if (wip.notes || i < 0) return <NotFound />
  const N = notes[i]
  const older = notes[i + 1]
  const newer = notes[i - 1]
  return (
    <Box level={1} title="blog">
      <Crumb trail={[{ label: 'blog', to: '/blog' }, { label: N.d }]} />
      <h2 className="post-t">{N.t}</h2>
      <div className="post-d">{N.d}</div>
      {N.pic && <img className="pic r" src={N.pic.src} alt={N.pic.alt} style={{ width: 120 }} />}
      {N.body.map((p, k) => <p key={k}>{p}</p>)}
      <div style={{ clear: 'both' }} />
      <div className="pager">
        {older ? <Link to={`/blog/${older.slug}`}>« older post</Link> : <span />}
        <Link to="/">back to home</Link>
        {newer ? <Link to={`/blog/${newer.slug}`}>newer post »</Link> : <span />}
      </div>
    </Box>
  )
}

export default Note

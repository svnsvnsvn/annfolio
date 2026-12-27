import { Link, useParams } from 'react-router-dom'
import PostWords from '../../components/PostWords'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Kao from '../../components/room/Kao'
import Wip from '../../components/room/Wip'
import { dotted, postPic, usePosts } from '../../posts'
import NotFound from './NotFound'

const Oops = () => <p>the blog didn&apos;t load. <button className="lk" onClick={() => window.location.reload()}>try again</button></p>

export function NotesList() {
  const posts = usePosts()
  const some = Array.isArray(posts) && posts.length > 0
  return (
    <Box level={1} title="blog" innerClass="log">
      <Crumb trail={[{ label: 'blog' }]} />
      {posts === null && <p>loading</p>}
      {posts === 'oops' && <Oops />}
      {posts?.length === 0 && <Wip>my blog is still being written. check back soon <Kao>(｡•̀ᴗ-)✧</Kao></Wip>}
      {some && posts.map((p) => (
        <div key={p.slug}><b>{dotted(p.date)}</b>{p.title} <Link className="open" to={`/blog/${p.slug}`} aria-label={`read ${p.title}`}>read more »</Link></div>
      ))}
      {some && (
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
  const posts = usePosts()
  if (!Array.isArray(posts)) return <Box level={1} title="blog">{posts ? <Oops /> : <p>loading</p>}</Box>
  const i = posts.findIndex((p) => p.slug === slug)
  if (i < 0) return <NotFound />
  const P = posts[i]
  const older = posts[i + 1]
  const newer = posts[i - 1]
  return (
    <Box level={1} title="blog">
      <Crumb trail={[{ label: 'blog', to: '/blog' }, { label: dotted(P.date) }]} />
      <h2 className="post-t">{P.title}</h2>
      <div className="post-d">{dotted(P.date)}</div>
      {P.pic && <img className="pic r post-pic" src={postPic(P)} alt={P.alt} />}
      <PostWords words={P.words} />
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

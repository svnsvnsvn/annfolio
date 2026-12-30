import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PostWords from '../../components/PostWords'
import Bears from '../../components/room/Bears'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Kao from '../../components/room/Kao'
import Wip from '../../components/room/Wip'
import { byMonth, find, longDate, markRead, postPic, replyTo, usePosts } from '../../posts'
import NotFound from './NotFound'

function Post({ p, one }) {
  useEffect(() => { markRead(p.slug) }, [p.slug])
  return (
    <Box level={1} className="post" title={longDate(p.date)} says={`blog, ${longDate(p.date)}`}>
      <Crumb trail={[one ? { label: 'blog', to: '/blog' } : { label: 'blog' }]} />
      <h2 className="post-t"><Link to={`/blog/${p.slug}`}>{p.title}</Link></h2>
      {p.pic && <img className="post-pic" src={postPic(p)} alt={p.alt} />}
      <PostWords words={p.words} />
      <p className="post-reply"><a href={replyTo(p)}>reply by email</a></p>
      <Bears key={p.slug} post={p.slug} />
    </Box>
  )
}

// every post there is, newest month first, with a search on top
function AllPosts({ posts, open }) {
  const [look, setLook] = useState('')
  const found = find(posts, look)
  return (
    <Box title="all my posts" className="all-posts">
      <input type="search" value={look} onChange={(e) => setLook(e.target.value)} placeholder="search" aria-label="search my posts" autoComplete="off" />
      <p className="sr" role="status">{look.trim() && `${found.length} ${found.length === 1 ? 'post' : 'posts'}`}</p>
      {byMonth(found).map(([month, list]) => (
        <section key={month}>
          <h3>{month}</h3>
          <ul>{list.map((p) => <li key={p.slug}><Link to={`/blog/${p.slug}`} aria-current={p.slug === open ? 'page' : undefined}>{p.title}</Link></li>)}</ul>
        </section>
      ))}
      {!found.length && <p>nothing about that yet</p>}
      <p className="all-rss"><a className="rss" href="/feed.xml" title="follow my blog in a feed reader">rss</a></p>
    </Box>
  )
}

function Blog() {
  const { slug } = useParams()
  const posts = usePosts()
  if (!Array.isArray(posts) || !posts.length) return (
    <Box level={1} title="blog">
      <Crumb trail={[{ label: 'blog' }]} />
      {posts === null && <p>loading</p>}
      {posts === 'oops' && <p>the blog didn&apos;t load. <button className="lk" onClick={() => window.location.reload()}>try again</button></p>}
      {posts?.length === 0 && <Wip>my blog is still being written. check back soon <Kao>(｡•̀ᴗ-)✧</Kao></Wip>}
    </Box>
  )
  const p = slug ? posts.find((x) => x.slug === slug) : posts[0]
  if (!p) return <NotFound />
  return (
    <div className="blog">
      <Post p={p} one={Boolean(slug)} />
      <AllPosts posts={posts} open={p.slug} />
    </div>
  )
}

export default Blog

import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { simpleSections, works, contactOpen } from '../../data/site'
import { dotted, monthOf, postPic, usePosts } from '../../posts'
import PostWords from '../PostWords'
import { useTheme } from '../../context/hooks'
import { ContactForm } from '../../pages/room/Contact'

export function SimpleHome() {
  const { hash } = useLocation()
  const posts = usePosts()
  const sections = Array.isArray(posts) && posts.length
    ? [...simpleSections, { title: 'blog', id: 'blog', rows: posts.map((p) => ({ a: p.title, when: monthOf(p.date), to: `/blog/${p.slug}` })) }]
    : simpleSections
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash, posts])

  return (
    <>
      <p className="mn-sub">mscs candidate at purdue. ml and security at mitre. i build machine learning systems and keep them secure.</p>
      {sections.map((sec) => (
        <section key={sec.title} id={sec.id || sec.title.toLowerCase()}>
          <h2>{sec.title}</h2>
          {sec.rows.map((r, i) => (
            <div className="row" key={i}>
              <span>
                {r.to ? <Link to={r.to} style={{ fontWeight: 500 }}>{r.a}</Link>
                  : r.href ? <a href={r.href} target="_blank" rel="noreferrer" style={{ fontWeight: 500 }}>{r.a}</a>
                    : <span style={{ fontWeight: 500 }}>{r.a}</span>}
                {r.b && <span className="mn-sub">, {r.b}</span>}
              </span>
              <span className="muted">{r.when}</span>
            </div>
          ))}
        </section>
      ))}
    </>
  )
}

export function SimpleWork() {
  const night = useTheme().theme === 'dark'
  const { slug } = useParams()
  const w = works.find((x) => x.slug === slug)
  if (!w) return <SimpleMissing />
  return (
    <section>
      <h2>project</h2>
      <div className="row"><h3 style={{ fontWeight: 500 }}>{w.name}</h3><span className="muted">{w.tag}</span></div>
      <img className="shot" src={(night && w.night) || w.wide || w.img} alt={(night && w.nightAlt) || w.alt} />
      <p>{w.desc}</p>
      <p className="mn-sub">used: {w.used}</p>
      {w.live && <p><a href={w.live} target="_blank" rel="noreferrer">try it with your own photo</a></p>}
      {w.github && <p><a href={w.github} target="_blank" rel="noreferrer">see the code on github</a></p>}
      {w.devpost && <p><a href={w.devpost} target="_blank" rel="noreferrer">see it on devpost</a></p>}
      {w.video && <p><a href={w.video} target="_blank" rel="noreferrer">watch the video</a></p>}
      <p><Link to="/#projects">back</Link></p>
    </section>
  )
}

export function SimpleNote() {
  const { slug } = useParams()
  const posts = usePosts()
  if (posts === null) return <p className="mn-sub">loading</p>
  const n = Array.isArray(posts) && posts.find((x) => x.slug === slug)
  if (!n) return <SimpleMissing />
  return (
    <section>
      <h2>blog</h2>
      <div className="row"><h3 style={{ fontWeight: 500 }}>{n.title}</h3><span className="muted">{dotted(n.date)}</span></div>
      {n.pic && <img className="shot" src={postPic(n)} alt={n.alt} />}
      <PostWords words={n.words} />
      <p className="mn-sub">follow new posts by <a href="/feed.xml">rss</a></p>
      <p><Link to="/#blog">back</Link></p>
    </section>
  )
}

export function SimpleMissing() {
  return (
    <section>
      <h2>404</h2>
      <p>this page wandered off somewhere. <Link to="/">back home</Link></p>
    </section>
  )
}

export function SimpleContact() {
  return (
    <section>
      <h2>let&apos;s connect</h2>
      {contactOpen && <p className="mn-sub">leave me a message and i&apos;ll write back.</p>}
      <ContactForm />
    </section>
  )
}

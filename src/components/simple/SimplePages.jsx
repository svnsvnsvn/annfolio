import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { simpleSections, works, notes, contactOpen, wip } from '../../data/site'
import { useTheme } from '../../context/hooks'
import { ContactForm } from '../../pages/room/Contact'

export function SimpleHome() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  return (
    <>
      <p className="mn-sub">mscs candidate at purdue. ml and security at mitre. i build machine learning systems and keep them secure.</p>
      {simpleSections.map((sec) => (
        <section key={sec.title} id={sec.id || sec.title.toLowerCase()}>
          <h2>{sec.title}</h2>
          {sec.rows.map((r, i) => (
            <div className="row" key={i}>
              <span>
                {r.to ? <Link to={r.to} style={{ fontWeight: 500 }}>{r.a}</Link>
                  : r.href ? <a href={r.href} target="_blank" rel="noreferrer" style={{ fontWeight: 500 }}>{r.a}</a>
                    : <span style={{ fontWeight: 500 }}>{r.a}</span>}
                <span className="mn-sub">, {r.b}</span>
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
      <div className="row"><span style={{ fontWeight: 500 }}>{w.name}</span><span className="muted">{w.tag}</span></div>
      <img className="shot" src={(night && w.night) || w.wide || w.img} alt={`${w.name} screenshot`} />
      <p>{w.desc}</p>
      <p className="mn-sub">used: {w.used}</p>
      {w.github && <p><a href={w.github} target="_blank" rel="noreferrer">see the code on github</a></p>}
      {w.devpost && <p><a href={w.devpost} target="_blank" rel="noreferrer">see it on devpost</a></p>}
      {w.video && <p><a href={w.video} target="_blank" rel="noreferrer">watch the video</a></p>}
      <p><Link to="/#projects">back</Link></p>
    </section>
  )
}

export function SimpleNote() {
  const { slug } = useParams()
  const n = !wip.notes && notes.find((x) => x.slug === slug)
  if (!n) return <SimpleMissing />
  return (
    <section>
      <h2>note</h2>
      <div className="row"><span style={{ fontWeight: 500 }}>{n.t}</span><span className="muted">{n.d}</span></div>
      {n.body.map((p, k) => <p key={k}>{p}</p>)}
      <p className="mn-sub">follow new notes by <a href="/feed.xml">rss</a></p>
      <p><Link to="/#notes">back</Link></p>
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

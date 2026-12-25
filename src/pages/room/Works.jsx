import { Link, useParams } from 'react-router-dom'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import { useTheme } from '../../context/hooks'
import PastLives from '../../components/room/PastLives'
import Slides from '../../components/room/Slides'
import { works } from '../../data/site'
import NotFound from './NotFound'

export function WorksList() {
  const night = useTheme().theme === 'dark'
  return (
    <Box level={1} title="works">
      <Crumb trail={[{ label: 'works' }]} />
      <div className="post-t">things i've made</div>
      <div className="works" style={{ marginTop: 6 }}>
        {works.map((w) => (
          <Link key={w.slug} to={`/works/${w.slug}`}>
            <img className="pic" src={(night && w.night) || w.thumb || w.img} alt={`${w.name} screenshot`} />
            <b>{w.name}</b><br /><span>{w.what}</span>
          </Link>
        ))}
      </div>
    </Box>
  )
}

function Work() {
  const { slug } = useParams()
  const i = works.findIndex((w) => w.slug === slug)
  if (i < 0) return <NotFound />
  const P = works[i]
  const prev = works[(i + works.length - 1) % works.length]
  const next = works[(i + 1) % works.length]
  return (
    <Box level={1} title={P.name}>
      <Crumb trail={[{ label: 'works', to: '/works' }, { label: P.name }]} />
      {P.versions
        ? <PastLives versions={P.versions} name={P.name} />
        : P.slides ? <Slides key={P.slug} slug={P.slug} name={P.name} slides={P.slides} />
        : <img className="pic" src={P.wide || P.img} alt={`${P.name} screenshot`} style={{ width: '100%', margin: '4px 0 6px' }} />}
      <div className="sub">what it is</div><p>{P.desc}</p>
      <div className="sub">what i used</div><p>{P.used}</p>
      <div className="sub">what i&apos;m proud of</div><p>{P.hi}</p>
      {(P.github || P.devpost || P.video) && (
        <>
          <div className="sub">links</div>
          {P.github && <p><a href={P.github} target="_blank" rel="noreferrer">see the code on github »</a></p>}
          {P.devpost && <p><a href={P.devpost} target="_blank" rel="noreferrer">see it on devpost »</a></p>}
          {P.video && <p><a href={P.video} target="_blank" rel="noreferrer">watch the video »</a></p>}
        </>
      )}
      <div className="pager">
        <Link to={`/works/${prev.slug}`}>« {prev.name}</Link>
        <Link to="/">back to home</Link>
        <Link to={`/works/${next.slug}`}>{next.name} »</Link>
      </div>
    </Box>
  )
}

export default Work

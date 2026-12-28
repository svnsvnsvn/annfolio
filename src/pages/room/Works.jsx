import { Link, useParams } from 'react-router-dom'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import { useTheme } from '../../context/hooks'
import PastLives from '../../components/room/PastLives'
import GatherDemo from '../../components/room/GatherDemo'
import Slides from '../../components/room/Slides'
import PosyPic from '../../components/room/PosyPic'
import SnarePic from '../../components/room/SnarePic'
import { works } from '../../data/site'
import NotFound from './NotFound'

export function WorksList() {
  const night = useTheme().theme === 'dark'
  return (
    <Box level={1} title="works">
      <Crumb trail={[{ label: 'works' }]} />
      <h2 className="post-t">things i've made</h2>
      <div className="works" style={{ marginTop: 6 }}>
        {works.map((w) => (
          <Link key={w.slug} to={`/works/${w.slug}`}>
            {w.slug === 'gather'
              ? <GatherDemo little />
              : w.slug === 'posy'
                ? <PosyPic src={w.img} alt="" />
              : w.slug === 'snare'
                ? <SnarePic alt="" />
              : <img className="pic" src={(night && w.night) || w.thumb || w.img} alt="" />}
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
        : P.slug === 'posy' ? <PosyPic src={P.img} alt={P.alt} big />
        : P.slides ? <Slides key={P.slug} slug={P.slug} name={P.name} slides={P.slides} />
        : P.slug === 'snare' ? <SnarePic alt={P.alt} big />
        : P.slug === 'gather' ? <GatherDemo live={P.live} />
        : <img className="pic" src={P.wide || P.img} alt={P.alt} style={{ width: '100%', margin: '4px 0 6px' }} />}
      <h2 className="sub">what it is</h2><p>{P.desc}</p>
      <h2 className="sub">what i used</h2><p>{P.used}</p>
      <h2 className="sub">what i&apos;m proud of</h2><p>{P.hi}</p>
      {(P.live || P.github || P.devpost || P.video) && (
        <>
          <h2 className="sub">links</h2>
          {P.live && <p><a href={P.live} target="_blank" rel="noreferrer">try it with your own photo »</a></p>}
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

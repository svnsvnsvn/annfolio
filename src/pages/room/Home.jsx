import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import GatherDemo from '../../components/room/GatherDemo'
import Box from '../../components/room/Box'
import Characters from '../../components/room/Characters'
import Kao from '../../components/room/Kao'
import Peek from '../../components/room/Peek'
import PixelGif from '../../components/room/PixelGif'
import { useTheme } from '../../context/hooks'
import PosyPic from '../../components/room/PosyPic'
import SnarePic from '../../components/room/SnarePic'
import { works, foods, wip } from '../../data/site'
import { dotted, usePosts } from '../../posts'
import { FoodPhoto } from './Food'

// word by word, so my dream bubbles can carry them off one at a time
const hi = 'hi hi, welcome! this site is my portfolio, my blog and my little corner of the web all in one. click around and stay a while'

function Home() {
  const night = useTheme().theme === 'dark'
  const posts = usePosts()
  return (
    <>
      <Box level={1} title="welcome!" cloth="clouds" innerStyle={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <img src="/img/toro-cheer.png" alt="Toro Inoue, a white cat, cheering with both arms up" style={{ width: 96, flex: 'none' }} />
        <div className="hi" style={{ paddingBottom: 4 }}>{hi.split(' ').map((w, i) => <Fragment key={i}><span>{w}</span> </Fragment>)}<Kao>(๑˃ᴗ˂)ﻭ</Kao></div>
        {night
          ? <PixelGif key="night" name="good-night" className="hello" alt="a little white bear in a blue nightcap hugging a pillow, with a sign that says good night" width="130" height="94" />
          : <PixelGif key="day" name="hello" className="hello" alt="a pink bunny with a flowery sign that says hello" width="130" height="109" />}
      </Box>

      <Peek name="peekers" width="240" height="20">
      <Box title="recent works" innerClass="works" cloth="dots">
        {works.slice(0, 6).map((w) => (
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
        {works.length > 6 && <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}><Link to="/works">see all works »</Link></div>}
      </Box>
      </Peek>

      <Peek name="puppies" width="83" height="20">
      <Box title="research corner" innerClass="log" cloth="graph">
        <img className="pic r" src="/img/spongebob-wave.gif" alt="SpongeBob waving" style={{ width: 110 }} />
        <div><b>2026</b>Florida work zone crash analysis: <a href="https://doi.org/10.1061/9780784486993.087" target="_blank" rel="noreferrer">published at CRC 2026</a>, plus a 1st place poster at the JU Research Symposium</div>
        <div style={{ border: 0 }}><b>2024</b>Adversarial evaluation of YOLO-P for self-driving (Mid-SURE)</div>
        <div style={{ clear: 'both', border: 0, padding: 0 }} />
      </Box>
      </Peek>

      {/* the blog shows up here once there's a post, and yummy eats once its wip flag in site.js is off */}
      {Array.isArray(posts) && posts.length > 0 && (
        <Box title="blog + updates" innerClass="log">
          <img className="pic r" src="/img/toro-worth-it.jpg" alt="Toro: is it really worth it?" style={{ width: 96 }} />
          {posts.slice(0, 4).map((p) => (
            <div key={p.slug}><b>{dotted(p.date)}</b>{p.title} <Link className="open" to={`/blog/${p.slug}`} aria-label={`read ${p.title}`}>read more »</Link></div>
          ))}
          <div style={{ clear: 'both', border: 0, padding: 0 }} />
        </Box>
      )}

      {!wip.food && (
        <Box title="yummy eats">
          <div className="foods">
            {foods.slice(0, 3).map((f) => (
              <Link key={f.slug} to={`/food/${f.slug}`}>
                <FoodPhoto food={f} />
                <b>{f.t}</b><span className="sm">{f.d}, {f.w}</span>
              </Link>
            ))}
          </div>
          <div style={{ textAlign: 'right', paddingTop: 4 }}><Link to="/food">more yummy eats »</Link></div>
        </Box>
      )}

      <Characters />
    </>
  )
}

export default Home

import { Link } from 'react-router-dom'
import Box from '../../components/room/Box'
import { works, notes, foods, wip } from '../../data/site'
import Wip from '../../components/room/Wip'
import { FoodPhoto } from './Food'

function Home() {
  return (
    <>
      <Box level={1} title="welcome!" innerStyle={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <img src="/img/toro-cheer.png" alt="Toro Inoue cheering" style={{ width: 96, flex: 'none' }} />
        <div style={{ paddingBottom: 4 }}>hi hi, welcome! this site is my portfolio, my notebook and my little corner of the web all in one. click around and stay a while (๑˃ᴗ˂)ﻭ</div>
      </Box>

      <Box title="recent works" innerClass="works">
        {works.slice(0, 6).map((w) => (
          <Link key={w.slug} to={`/works/${w.slug}`}>
            <img className="pic" src={w.thumb || w.img} alt={`${w.name} screenshot`} />
            <b>{w.name}</b><br /><span>{w.what}</span>
          </Link>
        ))}
        {works.length > 6 && <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}><Link to="/works">see all works »</Link></div>}
      </Box>

      <Box title="research corner" innerClass="log">
        <img className="pic r" src="/img/spongebob-wave.gif" alt="SpongeBob waving" style={{ width: 110 }} />
        <div><b>2026</b>Florida work zone crash analysis: <a href="https://doi.org/10.1061/9780784486993.087" target="_blank" rel="noreferrer">published at CRC 2026</a>, plus a 1st place poster at the JU Research Symposium</div>
        <div style={{ border: 0 }}><b>2024</b>Adversarial evaluation of YOLO-P for self-driving (Mid-SURE)</div>
        <div style={{ clear: 'both', border: 0, padding: 0 }} />
      </Box>

      <Box title="notes + updates" innerClass="log">
        <img className="pic r" src="/img/toro-worth-it.jpg" alt="Toro: is it really worth it?" style={{ width: 96 }} />
        {wip.notes ? <Wip>notes are coming soon!</Wip> : notes.slice(0, 4).map((n) => (
          <div key={n.slug}><b>{n.d}</b>{n.t} <Link className="open" to={`/notes/${n.slug}`}>read more »</Link></div>
        ))}
        <div style={{ clear: 'both', border: 0, padding: 0 }} />
      </Box>

      <Box title="yummy eats">
        {wip.food ? <Wip>the first yummy eats are on their way!</Wip> : <>
          <div className="foods">
            {foods.slice(0, 3).map((f) => (
              <Link key={f.slug} to={`/food/${f.slug}`}>
                <FoodPhoto food={f} />
                <b>{f.t}</b><span className="sm">{f.d}, {f.w}</span>
              </Link>
            ))}
          </div>
          <div style={{ textAlign: 'right', paddingTop: 4 }}><Link to="/food">more yummy eats »</Link></div>
        </>}
      </Box>

      <Box title="guestbook" innerClass="gb">
        <Wip>the guestbook is still being built. check back soon!</Wip>
      </Box>
    </>
  )
}

export default Home

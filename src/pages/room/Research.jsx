import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import { research } from '../../data/site'

function Research() {
  return (
    <Box level={1} title="research">
      <Crumb trail={[{ label: 'research' }]} />
      <img className="pic r" src="/img/spongebob-wave.gif" alt="SpongeBob waving" style={{ width: 110 }} />
      {research.map((r) => (
        <div key={r.title}>
          <div className="sub">{r.year}: {r.title}</div>
          <p>{r.desc}</p>
          <p className="tags">{r.award ? `${r.award}, ${r.where}` : r.where}{r.paper && <a className="tl" href={r.paper} target="_blank" rel="noreferrer">read the paper »</a>}{r.link && <a className="tl" href={r.link} target="_blank" rel="noreferrer">see the code »</a>}</p>
        </div>
      ))}
      <div style={{ clear: 'both' }} />
    </Box>
  )
}

export default Research

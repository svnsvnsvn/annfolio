import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'

function About() {
  return (
    <Box title="about me">
      <Crumb trail={[{ label: 'about me' }]} />
      <div className="post-t">hi, i&apos;m seven</div>
      <img className="pic r" src="/img/portrait-bow.png" alt="Seven's self-portrait with a pink bow" style={{ width: 110 }} />
      <div className="sub">now</div>
      <p>MS computer science at Purdue University, GEM Fellow.</p>
      <div className="sub">work</div>
      <p>AI software engineer at MITRE (May 2026 to present), with a TSAI engineer role there up next. Before that, AI security intern at Dun &amp; Bradstreet (2025 to 2026).</p>
      <div className="sub">a little more</div>
      <p>I&apos;m a computer science student minoring in data science and cybersecurity, and I&apos;m especially interested in computer vision and AI security. I love how machines can learn to see and understand visual data, and I&apos;m equally fascinated by keeping those systems secure and reliable. Outside of tech, I&apos;m a big anime fan, I love baking, and lately I&apos;ve been getting into crocheting. I like building things, whether it&apos;s code, bread, or a blanket.</p>
      <div style={{ clear: 'both' }} />
    </Box>
  )
}

export default About

import Box from '../../components/room/Box'
import Characters from '../../components/room/Characters'
import ColorOfTheDay from '../../components/room/ColorOfTheDay'
import Crumb from '../../components/room/Crumb'
import PixelGif from '../../components/room/PixelGif'

// The profile box beside this page already says what she does now,
// so this page is only her, in her own words.
function About() {
  return (
    <>
    <Box level={1} className="titled" title={<PixelGif name="about-me" alt="about me" width="153" height="31" />}>
      <Crumb trail={[{ label: 'about me' }]} />
      <div className="post-t">hi, i&apos;m seven</div>
      <div className="sub">a little more</div>
      <p>My name is Ann but I also go by my favorite number.</p>
      <p>I&apos;m an anime fan, I love baking, and lately I&apos;ve been getting into crocheting. I like building things, whether it&apos;s code, bread, or a blanket.</p>
    </Box>
    <Characters />
    <ColorOfTheDay />
    </>
  )
}

export default About

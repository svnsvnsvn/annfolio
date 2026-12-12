import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'

function Guestbook() {
  return (
    <Box title="guestbook" innerClass="gb">
      <Crumb trail={[{ label: 'guestbook' }]} />
      <div className="post-t" style={{ border: 0 }}>the guestbook opens soon</div>
      <div className="wip">⚒ under construction ⚒</div>
      <div style={{ border: 0 }}>i&apos;m still building this one so it only lets the nice notes through. check back later (｡•̀ᴗ-)✧</div>
    </Box>
  )
}

export default Guestbook

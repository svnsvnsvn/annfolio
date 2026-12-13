import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Wip from '../../components/room/Wip'

function Guestbook() {
  return (
    <Box level={1} title="guestbook" innerClass="gb">
      <Crumb trail={[{ label: 'guestbook' }]} />
      <div className="post-t" style={{ border: 0 }}>the guestbook opens soon</div>
      <Wip>i&apos;m still building this one so it only lets the nice notes through. check back later (｡•̀ᴗ-)✧</Wip>
    </Box>
  )
}

export default Guestbook

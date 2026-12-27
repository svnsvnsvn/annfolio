import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Kao from '../../components/room/Kao'
import Wip from '../../components/room/Wip'

function Guestbook() {
  return (
    <Box level={1} title="guestbook" innerClass="gb">
      <Crumb trail={[{ label: 'guestbook' }]} />
      <h2 className="post-t" style={{ padding: '3px 0' }}>the guestbook opens soon</h2>
      <Wip>i&apos;m still building this one so it only lets the nice messages through. check back later <Kao>(｡•̀ᴗ-)✧</Kao></Wip>
    </Box>
  )
}

export default Guestbook

import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'

function Guestbook() {
  return (
    <Box title="guestbook" innerClass="gb">
      <Crumb trail={[{ label: 'guestbook' }]} />
      <div className="post-t" style={{ border: 0 }}>the guestbook opens soon</div>
      <div style={{ border: 0 }}>(sample) signing will work here once the guestbook has somewhere to keep notes.</div>
      <div><b>visitor</b> sample note: your site is so cute!</div>
      <div><b>visitor</b> sample note: found you from your github</div>
    </Box>
  )
}

export default Guestbook

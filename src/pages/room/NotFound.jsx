import { Link } from 'react-router-dom'
import Box from '../../components/room/Box'

function NotFound() {
  return (
    <Box level={1} title="404" innerStyle={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      <img src="/confused_toro.png" alt="Toro, a white cat, looking confused with a paw on his chin" style={{ width: 90, flex: 'none' }} />
      <div>
        <h2 className="post-t">even toro got lost</h2>
        <p>this page wandered off somewhere. <Link to="/">back to home »</Link></p>
      </div>
    </Box>
  )
}

export default NotFound

import { Link } from 'react-router-dom'
import Box from '../../components/room/Box'

function NotFound() {
  return (
    <Box level={1} title="404" innerStyle={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      <img src="/confused_toro.png" alt="confused Toro" style={{ width: 90, flex: 'none' }} />
      <div>
        <div className="post-t">even toro got lost</div>
        <p>this page wandered off somewhere. <Link to="/">back to home »</Link></p>
      </div>
    </Box>
  )
}

export default NotFound

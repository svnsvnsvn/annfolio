import { useEffect, useState } from 'react'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Ds from '../../components/room/Ds'

function Life() {
  const [things, setThings] = useState(null)
  const [broken, setBroken] = useState(false)

  const stock = () => {
    setBroken(false)
    return fetch('/api/shelf').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => setThings(d.things)).catch(() => setBroken(true))
  }
  useEffect(() => { stock() }, [])

  return (
    <Box level={1} title="life outside of work">
      <Crumb trail={[{ label: 'life outside of work' }]} />
      <h2 className="s-hush">what i&apos;m watching and playing</h2>
      <Ds things={things} broken={broken} retry={stock} />
    </Box>
  )
}

export default Life

import { useEffect } from 'react'
import { neko } from '../neko'

// the cat who follows visitors around in cute mode
function Neko() {
  useEffect(() => {
    const cat = neko()
    return () => cat.destroy()
  }, [])
  return null
}

export default Neko

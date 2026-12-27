import { useEffect, useState } from 'react'

// today's date. phones keep a page open for days, so it looks again every minute
// and whenever the page is back on screen
export function useToday() {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const look = () => setToday((was) => (was.toDateString() === new Date().toDateString() ? was : new Date()))
    const tick = setInterval(look, 60000)
    document.addEventListener('visibilitychange', look)
    window.addEventListener('pageshow', look)
    return () => {
      clearInterval(tick)
      document.removeEventListener('visibilitychange', look)
      window.removeEventListener('pageshow', look)
    }
  }, [])
  return today
}

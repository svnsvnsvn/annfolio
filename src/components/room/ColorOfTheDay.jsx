import { useEffect, useState } from 'react'
import { sound } from '../../sounds'
import Box from './Box'
import { colorFor, friends, nameFor } from '../../data/colors'

// click any color to copy its code, hover to see where it comes from
function ColorOfTheDay() {
  const [today, setToday] = useState(() => new Date())
  const hex = colorFor(today)
  const [name, setName] = useState('')
  const [copied, setCopied] = useState('')

  useEffect(() => {
    let alive = true
    nameFor(today).then((n) => alive && setName(n)).catch(() => {})
    return () => { alive = false }
  }, [today])

  // phones keep a page open for days, so look at the date again whenever it's back on screen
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

  const copy = (c) => navigator.clipboard?.writeText(c).then(() => {
    sound('pop')
    setCopied(c)
    setTimeout(() => setCopied(''), 1600)
  }).catch(() => {})

  return (
    <Box title="color of the day" innerClass="cotd">
      <div className="cotd-top">
        <button className="cotd-main" style={{ background: hex }} onClick={() => copy(hex)} aria-label={`copy ${name} ${hex}`} />
        <div className="cotd-from">
          <span>color from <a href="https://github.com/druewilding/daily-color" target="_blank" rel="noreferrer">daily-color</a></span>
          <span>name from <a href="https://github.com/meodai/color-names" target="_blank" rel="noreferrer">color-names</a></span>
        </div>
      </div>
      <b className="jp">{name || '\u00a0'}</b>
      <span className="cotd-hex" role="status">{copied ? `copied ${copied}` : hex}</span>
      <div className="cotd-with">
        goes with
        {friends(hex).map((c) => <button key={c} style={{ background: c }} onClick={() => copy(c)} aria-label={`copy ${c}`} title={c} />)}
      </div>
    </Box>
  )
}

export default ColorOfTheDay

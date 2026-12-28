import { useEffect, useState } from 'react'
import { sound } from '../../sounds'
import { useToday } from '../../hooks/useToday'
import Box from './Box'
import { colorFor, friends, nameFor } from '../../data/colors'

// click any color to copy its code
function ColorOfTheDay() {
  const today = useToday()
  const hex = colorFor(today)
  const [name, setName] = useState('')
  const [copied, setCopied] = useState('')

  useEffect(() => {
    let alive = true
    nameFor(today).then((n) => alive && setName(n)).catch(() => {})
    return () => { alive = false }
  }, [today])

  const copy = (c) => navigator.clipboard?.writeText(c).then(() => {
    sound('pop')
    setCopied(c)
    setTimeout(() => setCopied(''), 1600)
  }).catch(() => {})

  return (
    <Box title="color of the day" innerClass="cotd" cloth="checks" innerStyle={{ '--today': hex }}>
      <div className="cotd-top">
        <button className="cotd-main" style={{ background: hex }} onClick={() => copy(hex)} aria-label={`copy ${name} ${hex}`} />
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

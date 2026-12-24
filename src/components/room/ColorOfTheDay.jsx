import { useState } from 'react'
import Box from './Box'
import { colorFor, friends } from '../../data/colors'

// click any color to copy its code
function ColorOfTheDay() {
  const { name, hex } = colorFor(new Date())
  const [copied, setCopied] = useState('')

  const copy = (c) => navigator.clipboard?.writeText(c).then(() => {
    setCopied(c)
    setTimeout(() => setCopied(''), 1600)
  }).catch(() => {})

  return (
    <Box title="today's crayon" innerClass="cotd">
      <div className="cotd-top">
        <button className="cotd-main" style={{ background: hex }} onClick={() => copy(hex)} aria-label={`copy ${name} ${hex}`} />
      </div>
      <b className="jp">{name}</b>
      <span className="cotd-hex" role="status">{copied ? `copied ${copied}` : hex}</span>
      <div className="cotd-with">
        goes with
        {friends(hex).map((c) => <button key={c} style={{ background: c }} onClick={() => copy(c)} aria-label={`copy ${c}`} title={c} />)}
      </div>
    </Box>
  )
}

export default ColorOfTheDay

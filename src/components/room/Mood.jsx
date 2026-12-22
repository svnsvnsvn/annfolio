import { useState } from 'react'
import { feeling } from '../../data/site'

// Seven's mood gif from imood.com, in the mood box's own colors. Changing the mood on imood changes it here.
// If imood is down, the typed mood in site.js shows instead.
function Mood({ dark }) {
  const [failed, setFailed] = useState(false)
  const [size, setSize] = useState(null)

  if (failed) return <div>{feeling.mood} {feeling.face}</div>

  const colors = dark ? 'fg-F2B8C9/bg-1F2542' : 'fg-AD4D73/bg-FFF6F8'
  // Doubled so the pixels stay crisp; a mood too long for the box drops back to the gif's real size.
  const fit = (e) => {
    const { naturalWidth: w, naturalHeight: h, parentElement } = e.currentTarget
    const scale = w * 2 <= parentElement.clientWidth ? 2 : 1
    setSize({ width: w * scale, height: h * scale })
  }

  return (
    <div className="imood">
      <img
        src={`https://moods.imood.com/display/uname-${feeling.imood}/${colors}/imood.gif`}
        alt="seven's current mood, from imood.com"
        style={size || { visibility: 'hidden' }}
        onLoad={fit}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

export default Mood

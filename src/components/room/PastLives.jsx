import { useState } from 'react'
import { useTheme } from '../../context/hooks'

// The big picture on a work page, plus a row of older versions. Picking one puts it in the big frame.
function PastLives({ versions, name }) {
  const [on, setOn] = useState(versions.length - 1)
  const night = useTheme().theme === 'dark'
  const shot = (x) => (night && x.night) || x.img
  const v = versions[on]
  return (
    <div className="past">
      <img key={v.img} className="pic past-big" src={shot(v)} alt={`${name}, ${v.name} (${v.when}). ${(night && v.nightAlt) || v.alt}`} />
      <p className="past-cap" aria-live="polite"><b>{v.when}</b> {v.note}</p>
      <div className="past-row" role="group" aria-label="versions of this site">
        {versions.map((x, i) => (
          <button key={x.img} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
            <img className="pic" src={shot(x)} alt="" />
            <span>{x.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default PastLives

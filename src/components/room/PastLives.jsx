import { useState } from 'react'

// The big picture on a work page, plus a row of older versions. Picking one puts it in the big frame.
function PastLives({ versions, name }) {
  const [on, setOn] = useState(versions.length - 1)
  const v = versions[on]
  return (
    <div className="past">
      <img key={v.img} className="pic past-big" src={v.img} alt={`${name}, ${v.name} (${v.when})`} />
      <p className="past-cap" aria-live="polite"><b>{v.when}</b> {v.note}</p>
      <div className="past-row" role="group" aria-label="versions of this site">
        {versions.map((x, i) => (
          <button key={x.img} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
            <img className="pic" src={x.img} alt="" />
            <span>{x.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default PastLives

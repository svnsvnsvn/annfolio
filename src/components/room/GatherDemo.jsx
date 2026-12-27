import { useEffect, useId, useRef, useState } from 'react'
import { trash } from '../../data/gather'
import { sound } from '../../sounds'
import '../../styles/gather.css'

// a line around the thing, then a gloss that slides over it. dashed when gather is only guessing
function Trace({ path, sure }) {
  const id = useId()
  return (
    <svg className={sure ? 'gd-trace' : 'gd-trace guess'} viewBox="0 0 100 100" aria-hidden="true">
      <clipPath id={`${id}c`}><path d={path} /></clipPath>
      <linearGradient id={`${id}g`}>
        <stop offset="0" stopColor="#FEC9EF" stopOpacity="0" />
        <stop offset=".45" stopColor="#FEC9EF" />
        <stop offset=".55" stopColor="#F7F3E9" />
        <stop offset=".65" stopColor="#FEC9EF" />
        <stop offset="1" stopColor="#FEC9EF" stopOpacity="0" />
      </linearGradient>
      <path className="gd-tint" d={path} />
      <g clipPath={`url(#${id}c)`}>
        <g transform="rotate(20 50 50)"><rect className="gd-gloss" x="-60" y="-50" width="60" height="200" fill={`url(#${id}g)`} /></g>
      </g>
      <path className="gd-line" d={path} pathLength="100" />
    </svg>
  )
}

// a working copy of the front of gather. it goes around the table by itself until someone taps something.
// little is the one in the list of works. that one is inside a link, so there's nothing to press
function GatherDemo({ little = false, live }) {
  const [on, setOn] = useState(1)
  const [taps, setTaps] = useState(0)
  const frame = useRef(null)
  const it = trash[on]

  useEffect(() => {
    if (taps || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer
    const watch = new IntersectionObserver(([e]) => {
      clearInterval(timer)
      if (e.isIntersecting) timer = setInterval(() => setOn((n) => (n + 1) % trash.length), 3400)
    }, { threshold: 0.4 })
    watch.observe(frame.current)
    return () => { clearInterval(timer); watch.disconnect() }
  }, [taps])

  const tap = (i) => {
    setOn(i)
    setTaps((n) => n + 1)
    sound(trash[i].name)
  }

  return (
    <div className={little ? 'pic gd little' : 'pic gd'} ref={frame} aria-hidden={little || undefined}>
      <div className="gd-page">
        <div className="gd-name">Gather</div>
        {!little && <p className="gd-tag">Find out which bin it goes in</p>}
        <div className="gd-card">
          <div className="gd-table">
            {trash.map((t, i) => {
              const inside = (
                <>
                  <img src={`/img/gather/${t.name}.webp`} alt={t.alt} width="520" height="520" />
                  {on === i && <Trace key={taps} path={t.path} sure={t.sure} />}
                </>
              )
              return little
                ? <div className="gd-thing" key={t.name}>{inside}</div>
                : <button type="button" className="gd-thing" key={t.name} aria-pressed={on === i} onClick={() => tap(i)}>{inside}</button>
            })}
          </div>
          <div aria-live={taps ? 'polite' : 'off'}>
            <div className="gd-answer">{it.answer}</div>
            {!little && <><p className="gd-odds">{it.odds}</p><p className="gd-where">{it.where}</p></>}
          </div>
          {live && <a className="gd-go" href={live} target="_blank" rel="noreferrer">Use my photo</a>}
        </div>
      </div>
    </div>
  )
}

export default GatherDemo

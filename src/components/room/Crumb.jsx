import { Link } from 'react-router-dom'

function Crumb({ trail }) {
  return (
    <div className="crumb">
      <Link to="/">home</Link>
      {trail.map((t) => (
        <span key={t.label}> » {t.to ? <Link to={t.to}>{t.label}</Link> : t.label}</span>
      ))}
    </div>
  )
}

export default Crumb

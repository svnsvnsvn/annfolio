import { Link, useParams } from 'react-router-dom'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import { foods } from '../../data/site'
import NotFound from './NotFound'

export function FoodPhoto({ food, big }) {
  if (food.photo) {
    return <img className="pic" src={food.photo} alt={food.t} style={big ? { maxWidth: 320, margin: '6px 0 8px' } : { width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
  }
  return <div className={big ? 'fph big' : 'fph'}>(sample)<br />food photo</div>
}

export function FoodList() {
  return (
    <Box title="food diary">
      <Crumb trail={[{ label: 'food diary' }]} />
      <div className="post-t">every meal so far</div>
      <div className="foods" style={{ marginTop: 6 }}>
        {foods.map((f) => (
          <Link key={f.slug} to={`/food/${f.slug}`}>
            <FoodPhoto food={f} />
            <b>{f.t}</b><span className="sm">{f.d}, {f.w}</span>
          </Link>
        ))}
      </div>
    </Box>
  )
}

function Food() {
  const { slug } = useParams()
  const i = foods.findIndex((f) => f.slug === slug)
  if (i < 0) return <NotFound />
  const F = foods[i]
  const older = foods[i + 1]
  const newer = foods[i - 1]
  return (
    <Box title="food diary">
      <Crumb trail={[{ label: 'food diary', to: '/food' }, { label: F.t }]} />
      <div className="post-t">{F.t}</div>
      <div className="post-d">{F.d}, {F.w}</div>
      <FoodPhoto food={F} big />
      <p>(sample) a few words about the meal: what it was, who made it and whether you would have it again.</p>
      <p>verdict: would eat again (๑ᵔ⤙ᵔ๑)</p>
      <div className="pager">
        {older ? <Link to={`/food/${older.slug}`}>« older meal</Link> : <span />}
        <Link to="/">back to home</Link>
        {newer ? <Link to={`/food/${newer.slug}`}>newer meal »</Link> : <span />}
      </div>
    </Box>
  )
}

export default Food

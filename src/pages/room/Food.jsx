import { Link, useParams } from 'react-router-dom'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Kao from '../../components/room/Kao'
import { foods, wip } from '../../data/site'
import Wip from '../../components/room/Wip'
import NotFound from './NotFound'

export function FoodPhoto({ food, big }) {
  if (food.photo) {
    return <img className="pic" src={food.photo} alt={food.t} style={big ? { maxWidth: 320, margin: '6px 0 8px' } : { width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
  }
  return <div className={big ? 'fph big' : 'fph'}>(sample)<br />food photo</div>
}

export function FoodList() {
  return (
    <Box level={1} title="yummy eats">
      <Crumb trail={[{ label: 'yummy eats' }]} />
      <h2 className="post-t">yummy eats</h2>
      <p className="sm">not every meal, just the ones worth sharing <Kao>(๑ᵔ⤙ᵔ๑)</Kao></p>
      {wip.food && <Wip>the first yummy eats are on their way <Kao>(๑ᵔ⤙ᵔ๑)</Kao></Wip>}
      {!wip.food && <div className="foods" style={{ marginTop: 6 }}>
        {foods.map((f) => (
          <Link key={f.slug} to={`/food/${f.slug}`}>
            <FoodPhoto food={f} />
            <b>{f.t}</b><span className="sm">{f.d}, {f.w}</span>
          </Link>
        ))}
      </div>}
    </Box>
  )
}

function Food() {
  const { slug } = useParams()
  const i = foods.findIndex((f) => f.slug === slug)
  if (wip.food || i < 0) return <NotFound />
  const F = foods[i]
  const older = foods[i + 1]
  const newer = foods[i - 1]
  return (
    <Box level={1} title="yummy eats">
      <Crumb trail={[{ label: 'yummy eats', to: '/food' }, { label: F.t }]} />
      <h2 className="post-t">{F.t}</h2>
      <div className="post-d">{F.d}, {F.w}</div>
      <FoodPhoto food={F} big />
      <p>(sample) a few words about it: what it was, where it was from and whether you would have it again.</p>
      <p>verdict: would eat again <Kao>(๑ᵔ⤙ᵔ๑)</Kao></p>
      <div className="pager">
        {older ? <Link to={`/food/${older.slug}`}>« older</Link> : <span />}
        <Link to="/">back to home</Link>
        {newer ? <Link to={`/food/${newer.slug}`}>newer »</Link> : <span />}
      </div>
    </Box>
  )
}

export default Food

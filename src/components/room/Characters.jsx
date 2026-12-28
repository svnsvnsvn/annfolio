import Box from './Box'
import { characters } from '../../data/site'

function Characters() {
  return (
    <Box title="favorite characters" cloth="berries">
      <div className="chars">
        {characters.map((c) => (
          <figure key={c.name}><img className="pic" src={c.img} alt={c.alt} /><figcaption>{c.name}</figcaption></figure>
        ))}
      </div>
    </Box>
  )
}

export default Characters

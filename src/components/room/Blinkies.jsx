import PixelGif from './PixelGif'

// file, what it says, height. all from artwork.neocities.org (credited in the footer)
const all = [
  ['miffy', 'miffy is my friend', 38],
  ['rilakkuma', 'i love rilakkuma', 20],
  ['goodnight', 'good night, sleep tight', 22],
  ['nap', 'when in doubt, take a nap!', 20],
  ['dream', 'i dream in pixels', 20],
  ['quiet', 'peace and quiet', 20],
  ['twinstars', 'little twin stars', 20],
  ['purin', 'pom pom purin', 20],
  ['sanrio', 'i love sanrio', 20],
  ['cake', 'i want cake!', 20],
  ['sweets', 'sanrio sweets', 20],
  ['cinnamoroll', 'cinnamoroll', 20]
]

function Blinkies() {
  return (
    <div className="blinkies">
      {all.map(([name, says, h]) => <PixelGif key={name} name={`b-${name}`} alt={says} width="150" height={h} />)}
    </div>
  )
}

export default Blinkies

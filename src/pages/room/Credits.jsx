import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'

const A = ({ to, children }) => <a href={to} target="_blank" rel="noreferrer">{children}</a>
const oga = 'https://opengameart.org/content/'
const commons = 'https://commons.wikimedia.org/wiki/File:'

// everything on the site that somebody else made. add new things here instead of next to the thing.
const thanks = [
  ['pixel furniture and blinkies', <A key="a" to="https://artwork.neocities.org/">artwork</A>],
  ['pixel fonts', <><A to="https://fontenddev.com/fonts/peanut-money/">peanut money</A> and <A to="https://fontenddev.com/fonts/bonefish/">bonefish</A> by jeti, <A to="https://creativecommons.org/licenses/by/4.0/">cc by 4.0</A></>],
  ['box patterns', <>
    <A to="https://artwork.neocities.org/backgrounds.html">artwork</A><br />
    the striped hearts are by <A to="https://mothcub.neocities.org/pixels/">mothcub</A>, turned pink
  </>],
  ['pixel bits', <A key="a" to="https://www.sweetcharm.net/">sweetcharm</A>],
  ['the cat', <><A to="https://en.wikipedia.org/wiki/Neko_(software)">neko</A> by kenji gotoh</>],
  ['button sounds', <>made with <A to="https://github.com/AnaArsonist/ruido">ruido</A></>],
  ['trash in the gather demo', <A key="a" to="https://github.com/garythung/trashnet">trashnet</A>],
  ['ds music', <>
    <A to={`${oga}cutie-pie`}>cutie pie</A> by francisleemusic, <A to="https://creativecommons.org/licenses/by/3.0/">cc by 3.0</A><br />
    <A to={`${oga}blueberries`}>blueberries</A> by viktor kraus, shortened, <A to="https://creativecommons.org/licenses/by/3.0/">cc by 3.0</A><br />
    <A to={`${oga}two-left-socks`}>two left socks</A> by congusbongus<br />
    <A to={`${oga}shop-theme`}>buy something!</A> by cleytonkauffman
  </>],
  ['little bears', <>an old pixel emoji set, artist unknown. found at <A to="http://cameliawonderland.blogspot.com/2013/09/cute-mini-blog-pixel-sets-kawaii-white.html">my wonderful world</A></>],
  ['pixel bayonetta', <>moving version of <A to="https://www.deviantart.com/aykell/art/Bayonetta-LSW-sprite-161380366">a sprite by aykell</A></>],
  ['song snippets', <A key="a" to="https://www.deezer.com/">deezer</A>],
  ['ds stylus', <>cut from <A to={`${commons}Nintendo_DS_Rose.JPG`}>a photo by savant-fou</A>, <A to="https://creativecommons.org/licenses/by-sa/3.0/">cc by-sa 3.0</A></>],
  ['ds cartridges', <>cut out and colored in from <A to={`${commons}Nintendo_game_cards.jpg`}>a photo by derrick rossignol</A>, <A to="https://creativecommons.org/licenses/by-sa/4.0/">cc by-sa 4.0</A></>],
  ['color of the day', <><A to="https://github.com/druewilding/daily-color">daily-color</A>, with names from <A to="https://github.com/meodai/color-names">color-names</A></>],
  ['mood', <A key="a" to="https://www.imood.com/">imood</A>]
]

function Credits() {
  return (
    <Box level={1} title="credits">
      <Crumb trail={[{ label: 'credits' }]} />
      <dl className="credits">
        {thanks.map(([what, who]) => <div key={what}><dt>{what}</dt><dd className={who.type === A ? undefined : 'wordy'}>{who}</dd></div>)}
      </dl>
    </Box>
  )
}

export default Credits

// Names every day's color ahead of time, so no two days in a year share a name.
// The names are from color-name-list, the list behind color.pizza (MIT).
//   npm install --no-save color-name-list && node scripts/name-colors.mjs 2026 2036
import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'
import { toOklch } from 'daily-color'
import { yearOf } from '../src/data/colorYear.js'

const [from, to] = process.argv.slice(2).map(Number)
const list = JSON.parse(readFileSync(process.env.NAMES || 'node_modules/color-name-list/dist/colornames.json', 'utf8'))

// not the vibe
const skip = /controlled|substance|drug|opium|cocaine|cannabis|weed|marijuana|hemp|absinthe|vodka|whisk|beer|drunk|dead|death|die\b|dying|corpse|zombie|kill|murder|blood|brain|flesh|bone|skin|nud|naked|sex|kiss|lust|sensual|lover|breast|boob|butt\b|bum\b|ass\b|puke|vomit|snot|mucus|pus\b|urine|pee\b|poo|toilet|sewer|sick|disease|infect|nurse|rot|mold|mould|slime|toxic|poison|radioactive|nuclear|weapon|gun|war\b|nazi|savage|tribal|indian|gypsy|eskimo|oriental|squaw|slave|devil|satan|hell\b|damn|fuck|shit|bitch|crap|bastard|hooker|beef|meat|squid|shrimp|spaghetti|fail|embarrass|bored|washed-out|testost|widow|hospital|dentist|negroni|euphoria|\bham\b|temptation|mexican|kul sharif|emperor|bath water|soap$|shiva|sacred|veins|depress|sad\b|ugly|\d/i

const spot = (hex) => {
  const { l, c, h } = toOklch(hex)
  const turn = (h * Math.PI) / 180
  return [l, c * Math.cos(turn), c * Math.sin(turn)]
}
const names = list.filter(({ name }) => !skip.test(name) && name.length <= 24).map(({ name, hex }) => ({ name: name.toLowerCase(), at: spot(hex) }))
  .filter(({ at }) => at[0] > 0.68 && at[0] < 0.94)

for (let year = from; year <= to; year++) {
  const used = new Set()
  let worst = 0
  const out = yearOf(year).map((hex) => {
    const at = spot(hex)
    let best, far = 9
    for (const n of names) {
      if (used.has(n.name)) continue
      const d = Math.hypot(at[0] - n.at[0], at[1] - n.at[1], at[2] - n.at[2])
      if (d < far) { far = d; best = n.name }
    }
    used.add(best)
    worst = Math.max(worst, far)
    return best
  })
  writeFileSync(new URL(`../src/data/colorNames/${year}.json`, import.meta.url), JSON.stringify(out))
  console.log(year, out.length, 'days', new Set(out).size, 'names, furthest match', worst.toFixed(3))
}

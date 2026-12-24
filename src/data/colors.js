import { getPalette } from 'daily-color'
import { dayOfYear } from './colorYear'

export { colorFor } from './colorYear'

// two neighbors on the color wheel and the one straight across
export const friends = (hex) => {
  const { analogous, complementary } = getPalette(hex)
  return [...analogous, complementary].map((c) => c.toUpperCase())
}

// one small file of names per year, made by scripts/name-colors.mjs
const names = import.meta.glob('./colorNames/*.json', { import: 'default' })

export const nameFor = async (date) => {
  const load = names[`./colorNames/${date.getFullYear()}.json`]
  return load ? (await load())[dayOfYear(date)] : ''
}

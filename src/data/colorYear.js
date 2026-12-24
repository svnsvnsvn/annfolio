import { getDailyColor, oklch, toOklch } from 'daily-color'

// daily-color turns the date into a random color. The hue is left alone, but the
// brightness and strength get squeezed into the range the rest of the site lives in
// (bubblegum, sage, powder blue, butter), so no day comes out muddy or neon.
const LIGHT = [0.74, 0.88]
const STRONG = [0.05, 0.12]
// how far apart two days have to be to look like two colors
const APART = 0.013

const squeeze = (n, [lo, hi]) => lo + Math.min(1, Math.max(0, n)) * (hi - lo)

const spot = (hex) => {
  const { l, c, h } = toOklch(hex)
  const turn = (h * Math.PI) / 180
  return [l, c * Math.cos(turn), c * Math.sin(turn)]
}

// every day of one year, in order. A day that lands on top of an earlier one takes
// tiny steps away from it until it's a color nobody else has.
const years = {}
export const yearOf = (year) => {
  if (years[year]) return years[year]
  const taken = []
  const days = []
  for (let day = new Date(year, 0, 1, 12); day.getFullYear() === year; day.setDate(day.getDate() + 1)) {
    const { l, c, h } = toOklch(getDailyColor(day))
    const light = squeeze(l, LIGHT)
    const strong = squeeze(c / 0.3, STRONG)
    let hex, at
    for (let step = 0; step < 900; step++) {
      const reach = Math.sqrt(step) / 30
      const turn = step * 2.4
      hex = oklch(
        Math.min(LIGHT[1], Math.max(LIGHT[0], light + Math.cos(turn) * reach * 0.14)),
        Math.min(STRONG[1], Math.max(STRONG[0], strong + Math.cos(turn * 1.7) * reach * 0.07)),
        h + Math.sin(turn) * reach * 60
      ).toUpperCase()
      at = spot(hex)
      if (taken.every((t) => Math.hypot(t[0] - at[0], t[1] - at[1], t[2] - at[2]) >= APART)) break
    }
    taken.push(at)
    days.push(hex)
  }
  return (years[year] = days)
}

export const dayOfYear = (date) =>
  Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 864e5)

// changes at midnight wherever the visitor is
export const colorFor = (date) => yearOf(date.getFullYear())[dayOfYear(date)]

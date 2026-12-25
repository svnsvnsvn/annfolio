import { defineCue, play } from '@anaarsonist/ruido'
import { knock, struck, thud, tick, tone } from '@anaarsonist/ruido/layers'
import { reverb } from '@anaarsonist/ruido/effects'

// a small bedroom with a lot of blankets in it
const bedroom = reverb({ decay: 0.22, predelay: 0.004, damping: 0.9, tone: 2200, mix: 0.09 })
const cue = (gain, layers) => defineCue({ gain, room: 0, effects: [bedroom], vary: { pitch: 0.012, level: 0.08 }, layers })

const cues = {
  // the switch on a bedside lamp: the press, then the spring letting go.
  // turning it off lands lower, turning it on lands higher with a bit of warmth.
  lampOff: cue(0.55, [
    tick(2300, { q: 2.5, decay: 0.008, peak: 0.3 }),
    knock(310, { decay: 0.03, peak: 0.2 }),
    tick(1300, { q: 2, decay: 0.012, peak: 0.26, offset: 0.075 }),
    knock(170, { decay: 0.055, peak: 0.24, offset: 0.075 }),
    thud(150, { decay: 0.06, peak: 0.12, offset: 0.077 }),
  ]),
  lampOn: cue(0.7, [
    tick(1700, { q: 2, decay: 0.01, peak: 0.26 }),
    knock(210, { decay: 0.04, peak: 0.22 }),
    tick(2900, { q: 2.5, decay: 0.008, peak: 0.3, offset: 0.065 }),
    knock(400, { decay: 0.03, peak: 0.18, offset: 0.065 }),
    tone({ frequency: 523.25, attack: 0.03, decay: 0.28, peak: 0.025, offset: 0.07 }),
  ]),
  // one card slid off the top of a stack
  flip: cue(1.5, [
    tick(1500, { color: 'pink', q: 0.8, attack: 0.006, decay: 0.035, peak: 0.3 }),
    tick(2600, { q: 2, decay: 0.006, peak: 0.22, offset: 0.03 }),
    knock(260, { decay: 0.022, peak: 0.12, offset: 0.03 }),
  ]),
  // a bubble: a short note that jumps up
  pop: cue(1.45, [
    tone({ frequency: 420, glideTo: 880, glideTime: 0.045, attack: 0.003, decay: 0.07, peak: 0.16 }),
    struck({ frequency: 880, material: 'marimba', decay: 0.16, peak: 0.035, offset: 0.03, hardness: 0 }),
  ]),
}

export const playSound = (name) => play(cues[name])
export default cues

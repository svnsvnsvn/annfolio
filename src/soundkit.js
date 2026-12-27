import { defineCue, play } from '@anaarsonist/ruido'
import { knock, struck, thud, tick, tone } from '@anaarsonist/ruido/layers'
import { reverb } from '@anaarsonist/ruido/effects'

// a small bedroom with a lot of blankets in it
const bedroom = reverb({ decay: 0.22, predelay: 0.004, damping: 0.9, tone: 2200, mix: 0.09 })
const cue = (gain, layers, more) => defineCue({ gain, room: 0, effects: [bedroom], vary: { pitch: 0.012, level: 0.08 }, layers, ...more })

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
  // my dream bubble filling up: a soft breath with one small lift. the second poke plays it higher
  swell: cue(1, [
    tone({ frequency: 294, glideTo: 392, glideTime: 0.06, attack: 0.012, decay: 0.15, peak: 0.13 }),
    tone({ frequency: 784, attack: 0.02, decay: 0.09, peak: 0.02, offset: 0.03 }),
  ]),
  // it goes: the skin snaps up, then the air in it lands on the blankets
  burst: cue(0.7, [
    tone({ frequency: 262, glideTo: 659, glideTime: 0.045, attack: 0.003, decay: 0.1, peak: 0.2 }),
    knock(196, { decay: 0.06, peak: 0.18 }),
    struck({ frequency: 523.25, material: 'marimba', decay: 0.26, peak: 0.05, offset: 0.035, hardness: 0 }),
  ]),
  // one of the little ones. dream.js tunes it by size
  bubble: cue(1, [
    tone({ frequency: 420, glideTo: 880, glideTime: 0.045, attack: 0.003, decay: 0.07, peak: 0.16 }),
    struck({ frequency: 880, material: 'marimba', decay: 0.16, peak: 0.035, offset: 0.03, hardness: 0 }),
  ], { retrigger: 'stack', minInterval: 0.03 }),
  // what it was carrying drops back onto the bed
  land: cue(1, [
    knock(262, { attack: 0.004, decay: 0.045, peak: 0.13 }),
    thud(190, { decay: 0.05, peak: 0.16 }),
  ], { minInterval: 0.05, vary: { pitch: 0.06, level: 0.15 } }),
}

export const playSound = (name, how) => play(cues[name], how)
export default cues

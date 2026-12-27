import { defineCue, play } from '@anaarsonist/ruido'
import { click, fm, knock, noise, struck, thud, tick, tone } from '@anaarsonist/ruido/layers'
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
  pop: cue(0.95, [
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
  // a cartridge going in: plastic sliding on plastic, then the spring catches it
  cartIn: cue(1.15, [
    noise({ color: 'pink', type: 'bandpass', frequency: 1300, glideTo: 2100, glideTime: 0.05, q: 1.1, attack: 0.012, decay: 0.05, peak: 0.2 }),
    click(2100, { decay: 0.014, peak: 0.2, offset: 0.058 }),
    knock(523.25, { decay: 0.035, peak: 0.2, offset: 0.06 }),
  ]),
  // and popping back out: the click comes first this time
  cartOut: cue(1.4, [
    click(1700, { decay: 0.012, peak: 0.18 }),
    knock(392, { decay: 0.028, peak: 0.16 }),
    noise({ color: 'pink', type: 'bandpass', frequency: 1900, glideTo: 1000, glideTime: 0.06, q: 1.1, attack: 0.01, decay: 0.06, peak: 0.16, offset: 0.02 }),
  ]),
  // no more cartridges that way: a rubber button with nowhere to go
  bump: cue(0.6, [
    knock(196, { attack: 0.004, decay: 0.05, peak: 0.2 }),
    tick(900, { q: 1.2, decay: 0.01, peak: 0.12 }),
  ]),
  // the little tv changing the channel till it lands on something
  tv: cue(1.3, [
    click(1500, { decay: 0.012, peak: 0.16 }),
    noise({ color: 'white', type: 'bandpass', frequency: 1900, q: 0.7, attack: 0.004, decay: 0.045, peak: 0.13, offset: 0.03 }),
    noise({ color: 'white', type: 'bandpass', frequency: 2500, q: 0.7, attack: 0.004, decay: 0.04, peak: 0.1, offset: 0.1 }),
    struck({ frequency: 1046.5, material: 'marimba', decay: 0.2, peak: 0.07, offset: 0.165, hardness: 0 }),
  ]),
  // the ds waking up and going to sleep: a slider switch and two notes out of a tiny speaker
  dsOn: cue(1.6, [
    click(2300, { decay: 0.01, peak: 0.16 }),
    fm({ frequency: 784, ratio: 2, index: 0.9, indexTo: 0.1, attack: 0.004, decay: 0.16, peak: 0.07, offset: 0.09 }),
    fm({ frequency: 1318.5, ratio: 2, index: 0.8, indexTo: 0.1, attack: 0.004, decay: 0.34, peak: 0.07, offset: 0.19 }),
  ]),
  dsOff: cue(1.35, [
    click(1800, { decay: 0.01, peak: 0.16 }),
    fm({ frequency: 784, ratio: 2, index: 0.7, indexTo: 0.1, attack: 0.005, decay: 0.12, peak: 0.06, offset: 0.07 }),
    fm({ frequency: 523.25, ratio: 2, index: 0.5, indexTo: 0.05, attack: 0.006, decay: 0.22, peak: 0.07, offset: 0.16 }),
  ]),
  // the trash in the gather demo. each one sounds like what it's made of, so you hear the answer
  // an empty bottle set down on its side: hard glass with a hollow middle
  bottle: cue(0.9, [
    struck({ frequency: 1046.5, material: 'glass', decay: 0.24, peak: 0.075, hardness: 1600 }),
    knock(392, { decay: 0.05, peak: 0.14 }),
  ]),
  // a flicked can: thin tin that rings for a second and rocks back once
  can: cue(1.35, [
    click(1700, { decay: 0.01, peak: 0.14 }),
    struck({ frequency: 784, material: 'metal', decay: 0.13, peak: 0.075, hardness: 1200 }),
    struck({ frequency: 880, material: 'metal', decay: 0.07, peak: 0.03, offset: 0.085, hardness: 900 }),
  ]),
  // an egg carton: soft paper pulp, nothing in it rings
  eggs: cue(1, [
    knock(294, { attack: 0.004, decay: 0.035, peak: 0.2 }),
    thud(196, { decay: 0.05, peak: 0.14 }),
    knock(262, { attack: 0.004, decay: 0.03, peak: 0.09, offset: 0.07 }),
  ]),
}

export const playSound = (name, how) => play(cues[name], how)
export default cues

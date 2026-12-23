// What the character looks like while he does something. Each function returns
// the parts of a pose that matter for it, and character.ts eases towards them.
// `t` is a clock in seconds, `dir` is -1 for left and 1 for right.

import { reach, type Pose } from './pose.ts';
import { RIG } from './rig.ts';

type Look = Partial<Pose>;

/** One part of a gesture: how long it lasts, and the pose to hold. */
export type Beat = [seconds: number, pose: Look];

const RAD = Math.PI / 180;
/** How far a thigh swings, in degrees, and how far one full turn of `stride` carries him. */
const SWING = 22;
const LEG = RIG.thigh + RIG.shin;
export const STRIDE = 4 * LEG * Math.sin(SWING * RAD);

// ------------------------------------------------------------------- states

/** Eyes and head turned towards something. Both numbers run from -1 to 1. */
export const looking = (x: number, y: number): Look => ({
  lookX: x,
  lookY: y,
  turn: x * 0.42,
  headTilt: x * 3,
  headNod: y * 4,
});

/** `stride` is an angle: one full turn is a step with each leg. */
export function walking(dir: number, stride: number): Look {
  const s = Math.sin(stride);
  const c = Math.cos(stride);
  const leg = (swing: number, forward: number) => {
    const thigh = -dir * swing * SWING;
    const shin = dir * (5 + 46 * Math.max(0, forward));
    // The sole is flat on the shelf while it carries him, and trails when lifted.
    const foot = -(thigh + shin) * (forward > 0 ? 0.35 : 0.9);
    return [thigh, shin, foot] as const;
  };
  const [legL, shinL, footL] = leg(s, c);
  const [legR, shinR, footR] = leg(-s, -c);
  return {
    ...{ legL, shinL, footL, legR, shinR, footR },
    armL: dir * s * 24 + 4,
    armR: -dir * s * 24 - 4,
    foreL: -dir * (14 + 8 * s),
    foreR: -dir * (14 - 8 * s),
    bob: LEG * (1 - Math.cos(s * SWING * RAD)),
    turn: dir * 0.85,
    lean: dir * 2,
    headTilt: 0,
    lookX: dir * 0.5,
    lookY: 0.1,
  };
}

/** The moment before take-off. */
export const crouching: Look = { jet: 1, flame: 0.25, squash: 0.09, armL: 24, armR: -24 };

/** `push` is the speed sideways and `sink` the speed down, both from -1 to 1. */
export function flying(t: number, push: number, sink: number): Look {
  const dir = Math.abs(push) > 0.12 ? Math.sign(push) : 0;
  const flicker = Math.sin(t * 61) * 0.1 + Math.sin(t * 37) * 0.08;
  return {
    jet: 1,
    flame: Math.min(1.25, Math.max(0.35, 0.75 + Math.abs(push) * 0.3 - sink * 0.45)) + flicker,
    tilt: push * 30,
    turn: push * 0.95,
    legL: push * 16 + 5 + Math.sin(t * 7) * 4,
    legR: push * 16 - 5 + Math.sin(t * 7 + 1.4) * 4,
    shinL: dir * 22 + Math.sin(t * 6) * 5,
    shinR: dir * 30 + Math.sin(t * 6 + 1) * 5,
    footL: dir * 24,
    footR: dir * 24,
    armL: 26 + push * 16 + Math.sin(t * 5) * 4,
    armR: -26 + push * 16 - Math.sin(t * 5) * 4,
    foreL: -18,
    foreR: 18,
    headTilt: -push * 14,
    lookX: push,
    lookY: sink * 0.8,
    smile: 14,
    mouthO: Math.abs(push) > 0.5 || sink < -0.4 ? 5 : 0,
    brows: 0.4,
  };
}

const startled: Look = { eyes: 1.6, brows: 1, mouthW: 9, mouthO: 12, smile: -1, lids: 0, turn: 0 };

/** Picked up and held still, for visitors who asked for less motion. */
export const held: Look = { ...startled, armL: 40, armR: -40 };

/** Hanging from the pointer. `swing` is how fast he swings, so arms and legs lag behind. */
export function dangling(t: number, swing: number): Look {
  const kick = Math.sin(t * 13);
  const lag = Math.max(-26, Math.min(26, swing * 0.05));
  return {
    ...startled,
    armL: 40 + kick * 10 - lag,
    armR: -40 + kick * 10 - lag,
    foreL: -30 - kick * 12,
    foreR: 30 - kick * 12,
    legL: 10 + kick * 14 - lag,
    legR: -10 + kick * 14 - lag,
    shinL: 14 - kick * 14,
    shinR: -14 - kick * 14,
    footL: 12,
    footR: 12,
    lookY: -0.8,
  };
}

export function falling(t: number): Look {
  const kick = Math.sin(t * 13);
  return {
    ...startled,
    armL: 142 + kick * 14,
    armR: -142 + kick * 14,
    foreL: 16,
    foreR: -16,
    legL: 16 + kick * 8,
    legR: -16 + kick * 8,
    shinL: 10,
    shinR: -10,
    lookY: 0.9,
  };
}

/** The face of someone explaining something. The question panel uses it too. */
export const talking = (t: number): Look => ({
  mouthO: Math.max(0, 5.5 + 5 * Math.sin(t * 17) + 3.5 * Math.sin(t * 11.3)),
  mouthW: 17 + 4 * Math.sin(t * 9),
  smile: 10,
  brows: 0.25 + 0.25 * Math.sin(t * 3.1),
  headTilt: 3 * Math.sin(t * 2.1),
});

/** Hands that go with it, one at a time. */
export function explaining(t: number): Look {
  const beat = Math.sin(t * 2.6);
  return beat > 0
    ? { armR: -26 - 14 * beat, foreR: -74 - 18 * beat }
    : { armL: 26 - 14 * beat, foreL: 74 - 18 * beat };
}

// ----------------------------------------------------------------- gestures

export function wave(): Beat[] {
  const up = { armR: -128, foreR: -18, headTilt: 4, smile: 16, brows: 0.35 };
  const out = { ...up, foreR: -52 };
  return [[0.28, up], [0.17, out], [0.17, up], [0.17, out], [0.17, up], [0.17, out], [0.25, up]];
}

export function fixTie(): Beat[] {
  const tie = reach('L', 156, 208);
  return [
    [0.35, { ...tie, headNod: 3, lookY: 0.6 }],
    [0.18, { ...reach('L', 161, 202), headNod: 3, lookY: 0.6 }],
    [0.18, { ...tie, headNod: 1 }],
  ];
}

export function fixGlasses(): Beat[] {
  const near = { ...reach('R', 216, 96), headTilt: -2 };
  return [
    [0.4, near],
    [0.2, { ...reach('R', 214, 88), headNod: -2, brows: 0.3, lids: 0.35 }],
    [0.2, near],
  ];
}

/** After a hard landing: shake it off, then straighten the tie. */
export function recover(): Beat[] {
  const low = { squash: 0.05, armL: 26, armR: -26, brows: -0.3, smile: 0, mouthW: 14 };
  return [
    [0.22, { ...low, lids: 1, headNod: 5 }],
    [0.16, { ...low, lids: 1, turn: 0.4 }],
    [0.16, { ...low, lids: 0.6, turn: -0.4 }],
    [0.16, { ...low, lids: 0.3, turn: 0.3 }],
    [0.25, { smile: 12 }],
    ...fixTie(),
  ];
}

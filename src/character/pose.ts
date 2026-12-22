// A pose is a flat list of numbers. States write target poses, the loop eases
// towards them, and `apply` moves the parts of the drawing. Angles are degrees.

import { eyelid, FACE, lips, MOUTH } from './face.ts';
import { RIG } from './rig.ts';

export interface Pose {
  /** Whole figure. */
  tilt: number;
  squash: number;
  bob: number;
  /** -1 faces left, 0 faces the reader, 1 faces right. */
  turn: number;
  lean: number;
  headTilt: number;
  headNod: number;
  lookX: number;
  lookY: number;
  /** 0 open, 1 closed. */
  lids: number;
  /** Above 1 is wide open. */
  eyes: number;
  brows: number;
  /** Mouth: half width, opening, smile. */
  mouthW: number;
  mouthO: number;
  smile: number;
  armL: number;
  foreL: number;
  armR: number;
  foreR: number;
  legL: number;
  shinL: number;
  legR: number;
  shinR: number;
  footL: number;
  footR: number;
  /** 0 hidden, 1 out. */
  jet: number;
  flame: number;
}

export const rest: Pose = {
  tilt: 0,
  squash: 0,
  bob: 0,
  turn: 0,
  lean: 0,
  headTilt: 0,
  headNod: 0,
  lookX: 0,
  lookY: 0,
  lids: 0,
  eyes: 1,
  brows: 0,
  mouthW: 20,
  mouthO: 0,
  smile: 4.5,
  armL: 9,
  foreL: -10,
  armR: -9,
  foreR: 10,
  legL: 2,
  shinL: -1,
  legR: -2,
  shinR: 1,
  footL: 0,
  footR: 0,
  jet: 0,
  flame: 0,
};

/** Arm angles that put a hand on a point of the drawing. The elbow points outwards. */
export function reach(side: 'L' | 'R', x: number, y: number): Partial<Pose> {
  const out = side === 'L' ? 1 : -1;
  const upper = RIG.upperArm;
  const lower = 68;
  const dx = x - (160 - 67 * out);
  const dy = y - 234;
  const d = Math.min(Math.hypot(dx, dy), upper + lower - 1);
  const deg = 180 / Math.PI;
  const shoulder = Math.acos((upper ** 2 + d ** 2 - lower ** 2) / (2 * upper * d));
  const elbow = Math.PI - Math.acos((upper ** 2 + lower ** 2 - d ** 2) / (2 * upper * lower));
  let arm = (Math.atan2(-dx, dy) + out * shoulder) * deg;
  // Lift the arm along the outside, not through the body.
  if (arm * out < -90) arm += 360 * out;
  const fore = -out * elbow * deg;
  return side === 'L' ? { armL: arm, foreL: fore } : { armR: arm, foreR: fore };
}

export type Parts = Record<string, SVGElement>;

export function partsOf(svg: Element): Parts {
  const parts: Parts = {};
  svg.querySelectorAll<SVGElement>('[data-p]').forEach((el) => {
    parts[el.dataset.p as string] = el;
  });
  return parts;
}

const n = (v: number) => Math.round(v * 100) / 100;

function set(parts: Parts, name: string, transform: string) {
  const el = parts[name];
  if (el && el.getAttribute('transform') !== transform) el.setAttribute('transform', transform);
}

const rot = (a: number, x = 0, y = 0) => `rotate(${n(a)} ${x} ${y})`;
const move = (x: number, y: number) => `translate(${n(x)} ${n(y)})`;

/** Drawing units to the photo pixels that face.ts is drawn in. */
const px = (units: number) => units / FACE.scale;

/** Sets a path or any other attribute, but only when it changed. */
function put(parts: Parts, name: string, value: string, attribute = 'd') {
  const el = parts[name];
  if (el && el.getAttribute(attribute) !== value) el.setAttribute(attribute, value);
}

function mouth(parts: Parts, p: Pose) {
  const m = lips(p.mouthW * 7, Math.max(0, p.mouthO) * 6, p.smile * 2.9);
  for (const name of ['lipTop', 'lipLow', 'lipLine', 'mouthIn', 'teeth'] as const) put(parts, name, m[name]);
  set(parts, 'lipGlow', `${move(0, m.glow)} scale(${n(Math.min(1, p.mouthW / rest.mouthW))} 1)`);
}

export function apply(parts: Parts, p: Pose) {
  const t = p.turn;
  const sx = 1 + p.squash * 0.5;
  const sy = 1 - p.squash;
  set(
    parts,
    'body',
    `${move(160, RIG.sole)} scale(${n(sx)} ${n(sy)}) ${move(-160, p.bob - RIG.sole)} ${rot(p.tilt, 160, 290)}`,
  );
  set(parts, 'upper', rot(p.lean, 160, RIG.hip));

  // Head. The face slides across the head to suggest a turn.
  set(parts, 'head', `${rot(p.headTilt, 160, 188)} ${move(t * 5, p.headNod)}`);
  const nod = px(p.headNod * 0.8);
  set(parts, 'hairBack', move(px(-t * 5), 0));
  set(parts, 'ears', move(px(-t * 6), 0));
  set(parts, 'features', move(px(t * 11), nod));
  set(parts, 'glasses', move(px(t * 12), nod));
  // The frames cast a soft shadow on the cheeks.
  set(parts, 'shade', move(px(t * 12) - 6, nod + 15));
  set(parts, 'hairFront', move(px(t * 4), 0));
  set(parts, 'nose', move(px(t * 4), 0));
  // The moustache draws in with the mouth, so that it never reaches far past the lips.
  const width = 0.72 + 0.28 * Math.min(1, p.mouthW / rest.mouthW);
  set(parts, 'moustache', `${move(px(t * 0.6) + MOUTH[0] * (1 - width), -p.mouthO)} scale(${n(width)} 1)`);

  for (const s of ['L', 'R'] as const) {
    const wide = 1 + (p.eyes - 1) * 0.2;
    set(parts, `eye${s}`, `scale(${n(wide)} ${n(p.eyes)})`);
    // The iris stays round, however far the eye opens.
    set(parts, `iris${s}`, `${move(p.lookX * 26, p.lookY * 11 - 3)} scale(${n(1 / wide)} ${n(1 / p.eyes)})`);
    set(parts, `glint${s}`, move(p.lookX * 20, p.lookY * 8 - 2));
    const [lid, lash] = eyelid(s, Math.min(1, Math.max(0, p.lids)));
    put(parts, `lid${s}`, lid);
    put(parts, `lash${s}`, lash);
  }
  set(parts, 'browL', `${move(0, -p.brows * 44)} ${rot(p.brows * -4, 700, 790)}`);
  set(parts, 'browR', `${move(0, -p.brows * 44)} ${rot(p.brows * 4, 1170, 786)}`);

  mouth(parts, p);

  // Turned sideways, the far arm and leg go behind the body.
  const far = t > 0.4 ? 'R' : t < -0.4 ? 'L' : '';
  if (parts.body && parts.body.dataset.far !== far) {
    parts.body.dataset.far = far;
    const { upper, trunk, legs, shoulderL, shoulderR, hipL, hipR } = parts;
    if (upper && trunk && legs && shoulderL && shoulderR && hipL && hipR) {
      upper.append(shoulderL, shoulderR);
      if (far) trunk.before(far === 'R' ? shoulderR : shoulderL);
      legs.append(...(far === 'L' ? [hipL, hipR] : [hipR, hipL]));
    }
  }

  set(parts, 'chest', move(t * 9, 0));
  set(parts, 'neck', move(t * 3, 0));
  set(parts, 'armL', rot(p.armL));
  set(parts, 'foreL', `${move(0, RIG.upperArm)} ${rot(p.foreL)}`);
  set(parts, 'armR', rot(p.armR));
  set(parts, 'foreR', `${move(0, RIG.upperArm)} ${rot(p.foreR)}`);

  // Legs come together a little when the figure turns sideways.
  set(parts, 'hipL', move(139 + Math.abs(t) * 8, RIG.hip));
  set(parts, 'hipR', move(181 - Math.abs(t) * 8, RIG.hip));
  set(parts, 'legL', rot(p.legL));
  set(parts, 'shinL', `${move(0, RIG.thigh)} ${rot(p.shinL)}`);
  set(parts, 'legR', rot(p.legR));
  set(parts, 'shinR', `${move(0, RIG.thigh)} ${rot(p.shinR)}`);
  // Facing the reader the shoes point outwards. Sideways they both point ahead.
  const dirL = t > 0.35 ? 1 : -1;
  const dirR = t < -0.35 ? -1 : 1;
  const len = Math.abs(t) > 0.35 ? 1 : 0.72;
  set(parts, 'footL', `${move(0, RIG.shin)} ${rot(p.footL)}`);
  set(parts, 'footR', `${move(0, RIG.shin)} ${rot(p.footR)}`);
  set(parts, 'shoeL', `scale(${dirL * len} 1)`);
  set(parts, 'shoeR', `scale(${dirR * len} 1)`);

  const jet = parts.jet;
  if (jet) {
    jet.style.display = p.jet < 0.03 ? 'none' : '';
    set(parts, 'tankL', move((1 - p.jet) * 50, 0));
    set(parts, 'tankR', move((p.jet - 1) * 50, 0));
    set(parts, 'flameL', `${move(58, 330)} scale(${n(0.6 + p.flame * 0.4)} ${n(Math.max(0, p.flame))})`);
    set(parts, 'flameR', `${move(262, 330)} scale(${n(0.6 + p.flame * 0.4)} ${n(Math.max(0, p.flame))})`);
  }
}

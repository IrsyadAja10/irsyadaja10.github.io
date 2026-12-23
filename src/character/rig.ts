// The walking figure: a body with named parts, and the head from face.ts.
//
// Coordinates are drawing units. The centre line is x = 160, the top of the hair is
// y = -14, the chin is y = 165 and the soles are y = 524. Parts that move carry
// `data-p` names; pose.ts turns and shifts them.

import { head, SHIRT, SKIN, SUIT, TIE } from './face.ts';
import { small } from './shapes-small.ts';

export const RIG = {
  width: 320,
  height: 540,
  top: -16,
  sole: 524,
  /** Height of the hips, and how far each is from the middle. */
  hip: 328,
  hipX: 17,
  thigh: 89,
  shin: 87,
  shoulder: 211,
  shoulderX: 61,
  upperArm: 58,
  foreArm: 65,
  /** The jetpack: how far each tank is from the middle, and where its flame starts. */
  tankX: 84,
  nozzle: 306,
};

const C = {
  trousers: '#27498f',
  trousersLight: '#3560ae',
  trousersDark: '#193366',
  shoe: '#5b3524',
  shoeLight: '#a26a48',
  shoeDark: '#3a2017',
  sole: '#1d1210',
  tank: '#f5f5f2',
  tankShade: '#c4c9d6',
  tankDark: '#28304f',
};

const arm = (side: 'L' | 'R') => {
  // The inner edge of the left arm is on the right, and the other way round.
  const s = side === 'L' ? 1 : -1;
  const [edge, far] = s > 0 ? [SUIT.dark, 0.75] : [SUIT.glow, 0.5];
  return `
  <g data-p="arm${side}">
    <path class="rim" fill="${SUIT.base}" d="M${-16 * s} 2C${-18 * s} -10 ${-10 * s} -18 ${1 * s} -18C${12 * s} -17 ${16 * s} -8 ${15 * s} 5L${12.5 * s} 60C${12.5 * s} 72 ${-12.5 * s} 72 ${-12.5 * s} 60Z"/>
    <path fill="${edge}" opacity="${far}" d="M${-16 * s} 2C${-17 * s} -8 ${-12 * s} -15 ${-6 * s} -17C${-11 * s} -4 ${-8 * s} 28 ${-7.5 * s} 68C${-11 * s} 67 ${-12.5 * s} 64 ${-12.5 * s} 60Z"/>
    <path fill="none" stroke="${SUIT.dark}" stroke-width="1.6" stroke-linecap="round" opacity=".6" d="M${11 * s} 46C${5 * s} 50 ${0 * s} 51 ${-3 * s} 50"/>
    <g data-p="fore${side}" transform="translate(0 ${RIG.upperArm})">
      <g data-p="hand${side}" transform="translate(0 51)">
        <path class="rim" fill="${SKIN.base}" d="M-8 0H8C10 5 12 12 11 18C10 25 6 30 0 30C-6 30 -11 25 -11 17C-11 11 -10 5 -8 0Z"/>
        <path class="rim" fill="${SKIN.light}" d="M${6 * s} 2C${12 * s} 5 ${16 * s} 11 ${15 * s} 18C${13 * s} 22 ${10 * s} 19 ${8 * s} 14Z"/>
        <path fill="${SKIN.shade}" d="M${-8 * s} 0H${8 * s}L${9 * s} 5C${2 * s} 8 ${-4 * s} 7 ${-9 * s} 5Z"/>
        <path fill="none" stroke="${SKIN.shade}" stroke-width="1.7" stroke-linecap="round" d="M${-5 * s} 27V19M${0.5 * s} 29V20M${5.500 * s} 27V20"/>
      </g>
      <path fill="${SHIRT.base}" d="M-10.500 46H10.500V53C6 55 -6 55 -10.500 53Z"/>
      <path class="rim" fill="${SUIT.base}" d="M-12.500 0C-12.500 -11 12.500 -11 12.500 0L11.500 49C6 51 -6 51 -11.500 49Z"/>
      <path fill="${edge}" opacity="${far}" d="M${-12.5 * s} 0C${-12.5 * s} -4 ${-10 * s} -7 ${-7 * s} -8L${-6.5 * s} 50C${-9 * s} 50 ${-11 * s} 49.500 ${-11.5 * s} 49Z"/>
      <path fill="${SUIT.dark}" d="M${7 * s} 40a1.500 1.500 0 1 0 .1 0ZM${7 * s} 34a1.500 1.500 0 1 0 .1 0Z"/>
    </g>
  </g>`;
};

const leg = (side: 'L' | 'R') => `
  <g data-p="leg${side}">
    <path class="rim" fill="${C.trousers}" d="M-19 -10H19C20 22 17 60 14.500 ${RIG.thigh}C14.500 ${RIG.thigh + 11} -14.500 ${RIG.thigh + 11} -14.500 ${RIG.thigh}C-17 60 -20 22 -19 -10Z"/>
    <path fill="${C.trousersDark}" opacity=".8" d="M-19 -10C-20 22 -17 60 -14.500 ${RIG.thigh}C-14.500 94 -11 97 -7 98C-8 60 -10 24 -8 -10Z"/>
    <path fill="${C.trousersLight}" opacity=".75" d="M2 4C5 34 5 64 4 ${RIG.thigh + 8}H7C8.500 64 9 34 7 4Z"/>
    <g data-p="shin${side}" transform="translate(0 ${RIG.thigh})">
      <g data-p="foot${side}" transform="translate(0 ${RIG.shin})">
        <g data-p="shoe${side}">
          <path class="rim" fill="${C.shoe}" d="M-13 -8H11C14 -1 24 1 32 6C37 9 37 14 35 16.500H-14C-16 9 -15 -1 -13 -8Z"/>
          <path fill="${C.shoeDark}" d="M-13 -8C-15 -1 -16 9 -14 16.500H2C-4 12 -7 4 -7 -8Z"/>
          <path fill="${C.shoeLight}" opacity=".8" d="M17 4.500C24 6 30 8 33 12C27 11 20 9.500 15 8Z"/>
          <path fill="${C.sole}" d="M-15 14.500H36C36.500 18 36 20 33 20H17C14 20 13 18.500 10 18.500H3V20H-12C-15 20 -16 18 -15 14.500Z"/>
          <path fill="none" stroke="${C.shoeDark}" stroke-width="1.8" stroke-linecap="round" d="M6 0C9 -1.500 12 -1.500 14 -1M9 4C12 2 15 2 18 2.500"/>
        </g>
      </g>
      <path class="rim" fill="${C.trousers}" d="M-14.500 0C-14.500 -9 14.500 -9 14.500 0C15 30 14 58 13.500 ${RIG.shin - 3}C6 ${RIG.shin} -6 ${RIG.shin} -13.500 ${RIG.shin - 3}C-13.500 58 -15 30 -14.500 0Z"/>
      <path fill="${C.trousersDark}" opacity=".8" d="M-14.500 0C-15 30 -13.500 58 -13.500 ${RIG.shin - 3}C-11 ${RIG.shin - 2} -9 ${RIG.shin - 1.5} -6.500 ${RIG.shin - 1}C-6 56 -8 26 -7 -6C-11 -5 -14.500 -3 -14.500 0Z"/>
      <path fill="${C.trousersLight}" opacity=".75" d="M4 -4C5 28 5 56 4.500 ${RIG.shin - 2}H7C8 56 8 28 7 -4Z"/>
    </g>
  </g>`;

const torso = `
  <g data-p="torso">
    <path class="rim" fill="${SUIT.base}" d="M134 175C124 185 110 190 97 197C87 201 85 212 88 225C92 243 101 257 103 273C104 295 99 318 95 339C116 345 140 347 158 345L163 338L168 345C184 346 206 344 225 339C221 318 216 295 217 273C219 257 228 243 232 225C235 212 233 201 223 196C210 190 196 185 186 175Z"/>
    <path fill="${SUIT.dark}" opacity=".72" d="M97 196C87 201 85 212 88 225C92 243 101 257 103 273C104 295 99 318 95 339C102 341 110 342.500 118 343.500C121 320 121 296 119 275C115 250 104 226 104 193Z"/>
    <path fill="${SUIT.light}" opacity=".7" d="M213 192C222 195 229 200 230 208C226 230 216 250 213 272C211 296 214 320 217 341L225 339C221 318 216 295 217 273C219 257 228 243 232 225C235 212 233 201 223 196Z"/>
  </g>
  <g data-p="neck">
    <path fill="${SKIN.deep}" d="M138 146H182V177C179 188 170 195 160 197C150 195 141 188 138 177Z"/>
    <path fill="${SKIN.shade}" d="M169 171C176 168 180 163 182 157V177C180 186 172 193 164 196C168 189 170 181 169 171Z"/>
  </g>
  <g data-p="chest">
    <path fill="${SHIRT.base}" d="M133 184C138 220 150 250 161 274C172 250 183 220 187 184L160 196Z"/>
    <path fill="${SHIRT.shade}" opacity=".85" d="M133 184C138 220 150 250 161 274V252C151 236 146 214 144 190Z"/>
    <path fill="${TIE.base}" d="M150.500 199L160 192L169.500 199L165 211L171 246L160.500 268L150 246L156 211Z"/>
    <path fill="${TIE.light}" d="M150.500 199L160 192L169.500 199L165 211H156Z"/>
    <path fill="${TIE.dark}" d="M156 211L150 246L160.500 268V246L159 211Z"/>
    <path fill="${SUIT.light}" d="M132 176C124 181 118 185 113 189L125 212L117 218L160 284C150 252 137 218 132 176Z"/>
    <path fill="${SUIT.glow}" opacity=".85" d="M188 176C196 181 202 185 207 189L195 212L203 218L160 284C170 252 183 218 188 176Z"/>
    <path fill="${SUIT.light}" d="M188 176C195 181 201 185 205.500 189L193 212L200.500 218L160 281C170 252 183 218 188 176Z"/>
    <path fill="${SHIRT.shade}" d="M135 163C130 176 134 193 144 207L160 194C149 187 140 177 137.500 163Z"/>
    <path fill="${SHIRT.base}" d="M185 163C190 176 186 193 176 207L160 194C171 187 180 177 182.500 163Z"/>
    <path fill="none" stroke="${SUIT.dark}" stroke-width="2.4" stroke-linecap="round" d="M160 284C162 304 162 324 160 343M188 306L212 302M108 302L131 306"/>
    <path fill="none" stroke="${SUIT.dark}" stroke-width="1.7" stroke-linecap="round" opacity=".7" d="M113 189L125 212L117 218L160 284L203 218L195 212L207 189"/>
    <circle cx="166.500" cy="293" r="3" fill="${SUIT.dark}"/>
    <circle cx="167" cy="314" r="3" fill="${SUIT.dark}"/>
  </g>`;

const tank = (side: 'L' | 'R') => {
  const x = 160 + (side === 'L' ? -RIG.tankX : RIG.tankX);
  const y = RIG.nozzle;
  return `
  <g data-p="tank${side}">
    <g data-p="flame${side}" transform="translate(${x} ${y})">
      <path fill="#ff6a2b" d="M-13 0C-18 24 -7 44 0 72C7 44 18 24 13 0Z"/>
      <path fill="#ffb52e" d="M-9 0C-12 18 -5 32 0 52C5 32 12 18 9 0Z"/>
      <path fill="#fff6d6" d="M-5 0C-7 11 -3 18 0 30C3 18 7 11 5 0Z"/>
    </g>
    <path class="rim" fill="${C.tankDark}" d="M${x - 10} ${y - 20}H${x + 10}L${x + 14} ${y + 3}H${x - 14}Z"/>
    <path class="rim" fill="${C.tank}" d="M${x - 16} ${y - 94}C${x - 16} ${y - 122} ${x + 16} ${y - 122} ${x + 16} ${y - 94}V${y - 24}C${x + 16} ${y - 16} ${x - 16} ${y - 16} ${x - 16} ${y - 24}Z"/>
    <path fill="${C.tankShade}" d="M${x + 5} ${y - 113}C${x + 12} ${y - 109} ${x + 16} ${y - 103} ${x + 16} ${y - 94}V${y - 24}C${x + 16} ${y - 20} ${x + 11} ${y - 18} ${x + 5} ${y - 18}Z"/>
    <path fill="${C.tankDark}" d="M${x - 16} ${y - 82}H${x + 16}V${y - 71}H${x - 16}Z"/>
  </g>`;
};

const jet = `
  <g data-p="jet">
    <path stroke="${C.tankDark}" stroke-width="11" d="M${160 - RIG.tankX + 8} 240H${160 + RIG.tankX - 8}"/>
    ${tank('L')}
    ${tank('R')}
  </g>`;

const tidy = (svg: string) => svg.replace(/\s*\n\s*/g, '');

/** The whole figure. `id` keeps clip paths unique when several are on a page. */
export function figure(id: string): string {
  return tidy(`<svg class="rig" viewBox="0 ${RIG.top} ${RIG.width} ${RIG.height}" aria-hidden="true" focusable="false">
  <g data-p="body">
    ${jet}
    <g data-p="legs">
      <g data-p="hipL" transform="translate(${160 - RIG.hipX} ${RIG.hip})">${leg('L')}</g>
      <g data-p="hipR" transform="translate(${160 + RIG.hipX} ${RIG.hip})">${leg('R')}</g>
    </g>
    <g data-p="upper">
      <g data-p="trunk">${torso}${head(id, small)}</g>
      <g data-p="shoulderL" transform="translate(${160 - RIG.shoulderX} ${RIG.shoulder})">${arm('L')}</g>
      <g data-p="shoulderR" transform="translate(${160 + RIG.shoulderX} ${RIG.shoulder})">${arm('R')}</g>
    </g>
  </g>
</svg>`);
}

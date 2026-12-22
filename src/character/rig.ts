// The walking figure: a body with named parts, and the head from face.ts.
//
// Coordinates are drawing units. The centre line is x = 160, the top of the
// hair is y = -16, the chin is y = 199 and the soles are y = 524. Parts that
// move carry `data-p` names; pose.ts turns and shifts them.

import { head, SHIRT, SKIN, SUIT, TIE } from './face.ts';

export const RIG = { width: 320, height: 540, top: -16, sole: 524, hip: 366, thigh: 68, shin: 66, upperArm: 62 };

const C = {
  trousers: '#302f36',
  trousersDark: '#222127',
  crease: '#4a4952',
  shoe: '#211d20',
  shoeLight: '#554d52',
  sole: '#0f0d0f',
  tank: '#f5f5f2',
  tankShade: '#c4c9d6',
  tankDark: '#28304f',
};

const arm = (side: 'L' | 'R') => {
  // The inner edge of the left arm is on the right, and the other way round.
  const s = side === 'L' ? 1 : -1;
  return `
  <g data-p="arm${side}">
    <path class="rim" fill="${SUIT.base}" d="M${-18 * s} 0C${-19 * s} -16 ${-8 * s} -23 ${4 * s} -21C${15 * s} -18 ${18 * s} -8 ${17 * s} 6L${13 * s} 60C${13 * s} 75 ${-14 * s} 75 ${-14 * s} 60Z"/>
    <path fill="${s > 0 ? SUIT.dark : SUIT.light}" d="M${-18 * s} 0C${-19 * s} -11 ${-15 * s} -17 ${-10 * s} -20C${-12 * s} -4 ${-9 * s} 30 ${-8 * s} 69C${-12 * s} 68 ${-14 * s} 65 ${-14 * s} 60Z"/>
    <g data-p="fore${side}" transform="translate(0 62)">
      <g data-p="hand${side}" transform="translate(0 55)">
        <path class="rim" fill="${SKIN.base}" d="M-10 0H10C13 7 14 16 11 23C8 29 -2 31 -8 27C-13 22 -13 8 -10 0Z"/>
        <path class="rim" fill="${SKIN.base}" d="M${7 * s} 3C${14 * s} 5 ${18 * s} 11 ${17 * s} 18C${15 * s} 22 ${11 * s} 20 ${9 * s} 15Z"/>
        <path fill="none" stroke="${SKIN.shade}" stroke-width="2" stroke-linecap="round" d="M-4 28V20M3 28V20"/>
      </g>
      <rect x="-11.5" y="49" width="23" height="8" rx="2" fill="${SHIRT.base}"/>
      <path class="rim" fill="${SUIT.base}" d="M-14 0C-14 -12 13 -12 13 0L12.5 52H-12.500Z"/>
      <path fill="${s > 0 ? SUIT.dark : SUIT.light}" d="${s > 0 ? 'M-14 0L-12.5 52H-7L-8 -8C-12 -7 -14 -4 -14 0Z' : 'M13 0L12.5 52H7L8 -8C12 -7 13 -4 13 0Z'}"/>
    </g>
  </g>`;
};

const leg = (side: 'L' | 'R') => `
  <g data-p="leg${side}">
    <path class="rim" fill="${C.trousers}" d="M-22 -8H22C23 18 20 45 17 68C17 80 -17 80 -17 68C-20 45 -23 18 -22 -8Z"/>
    <path fill="${C.trousersDark}" d="M-22 -8C-23 18 -20 45 -17 68C-17 74 -13 76 -9 77C-10 45 -11 18 -10 -8Z"/>
    <g data-p="shin${side}" transform="translate(0 ${RIG.thigh})">
      <g data-p="foot${side}" transform="translate(0 ${RIG.shin})">
        <g data-p="shoe${side}">
          <path class="rim" fill="${C.shoe}" d="M-15 -8H12C15 -1 26 2 33 8C37 11 37 16 35 18H-16C-18 9 -17 -1 -15 -8Z"/>
          <path fill="${C.sole}" d="M-17 15H36V20C36 23 34 24 31 24H-13C-16 24 -17 22 -17 19Z"/>
          <path fill="none" stroke="${C.shoeLight}" stroke-width="2.5" stroke-linecap="round" d="M6 0C10 3 16 6 23 8"/>
        </g>
      </g>
      <path class="rim" fill="${C.trousers}" d="M-17 0C-17 -10 17 -10 17 0C18 23 17 44 17 64H-16C-16 44 -17 23 -17 0Z"/>
      <path fill="${C.trousersDark}" d="M-17 0C-17 23 -16 44 -16 64H-8C-8 41 -9 20 -9 -6C-14 -5 -17 -3 -17 0Z"/>
    </g>
  </g>`;

const torso = `
  <g data-p="torso">
    <path class="rim" fill="${SUIT.base}" d="M130 188C126 200 114 208 88 217C79 223 78 234 82 246C90 268 98 288 100 308C99 330 95 350 90 370C132 381 188 381 230 370C225 350 221 330 220 308C222 288 230 268 238 246C242 234 241 223 232 217C206 208 194 200 190 188Z"/>
    <path fill="${SUIT.dark}" d="M88 217C79 223 78 234 82 246C90 268 98 288 100 308C99 330 95 350 90 370C98 372 107 374 116 375C120 350 121 330 119 308C116 280 104 250 96 214Z"/>
    <g data-p="chest">
      <path fill="${SHIRT.base}" d="M128 196C134 232 147 262 160 284C173 262 186 232 192 196Z"/>
      <path fill="${SHIRT.shade}" d="M128 196C134 232 147 262 160 284V256C149 242 140 222 137 198Z" opacity=".8"/>
      <path fill="${TIE.base}" d="M149 222H171L166 236L173 270L160 289L147 270L154 236Z"/>
      <path fill="${TIE.light}" d="M149 222H171L166.500 237H153.500Z"/>
      <path fill="${TIE.dark}" d="M154 237L147 270L160 289V262L158 237Z"/>
      <path fill="${SUIT.light}" d="M126 199C115 203 107 208 103 213L117 237L108 243L160 298C148 266 133 234 126 199ZM194 199C205 203 213 208 217 213L203 237L212 243L160 298C172 266 187 234 194 199Z"/>
      <path fill="${SHIRT.base}" d="M128 184C122 199 126 218 137 234L160 216L183 234C194 218 198 199 192 184Z"/>
      <path fill="${SHIRT.shade}" d="M128 184C122 199 126 218 137 234L146 227C136 214 132 200 134 186Z"/>
      <path fill="none" stroke="${SUIT.dark}" stroke-width="3" stroke-linecap="round" d="M160 298C160 322 158 350 153 374M185 338L210 334M112 334L132 338"/>
      <circle cx="167" cy="310" r="4" fill="${SUIT.dark}"/>
      <circle cx="166" cy="334" r="4" fill="${SUIT.dark}"/>
    </g>
  </g>
  <g data-p="neck">
    <path fill="${SKIN.deep}" d="M131 172H189V196C186 208 172 217 160 219C148 217 134 208 131 196Z"/>
    <path fill="${SKIN.shade}" d="M172 202C180 199 186 193 189 184V196C186 207 174 215 164 218C168 213 171 208 172 202Z"/>
  </g>`;

const tank = (side: 'L' | 'R', x: number) => `
  <g data-p="tank${side}">
    <g data-p="flame${side}" transform="translate(${x} 330)">
      <path fill="#ff6a2b" d="M-15 0C-20 26 -8 48 0 78C8 48 20 26 15 0Z"/>
      <path fill="#ffb52e" d="M-10 0C-13 20 -5 34 0 56C5 34 13 20 10 0Z"/>
      <path fill="#fff6d6" d="M-5 0C-7 12 -3 20 0 32C3 20 7 12 5 0Z"/>
    </g>
    <path class="rim" fill="${C.tankDark}" d="M${x - 11} 310H${x + 11}L${x + 16} 334H${x - 16}Z"/>
    <path class="rim" fill="${C.tank}" d="M${x - 18} 230C${x - 18} 200 ${x + 18} 200 ${x + 18} 230V306C${x + 18} 314 ${x - 18} 314 ${x - 18} 306Z"/>
    <path fill="${C.tankShade}" d="M${x + 6} 210C${x + 14} 214 ${x + 18} 220 ${x + 18} 230V306C${x + 18} 310 ${x + 12} 312 ${x + 6} 312Z"/>
    <path fill="${C.tankDark}" d="M${x - 18} 244H${x + 18}V256H${x - 18}Z"/>
  </g>`;

const jet = `
  <g data-p="jet">
    <path stroke="${C.tankDark}" stroke-width="12" d="M66 262H254"/>
    ${tank('L', 58)}
    ${tank('R', 262)}
  </g>`;

const tidy = (svg: string) => svg.replace(/\s*\n\s*/g, '');

/** The whole figure. `id` keeps clip paths unique when several are on a page. */
export function figure(id: string): string {
  return tidy(`<svg class="rig" viewBox="0 ${RIG.top} ${RIG.width} ${RIG.height}" aria-hidden="true" focusable="false">
  <g data-p="body">
    ${jet}
    <g data-p="legs">
      <g data-p="hipL" transform="translate(139 ${RIG.hip})">${leg('L')}</g>
      <g data-p="hipR" transform="translate(181 ${RIG.hip})">${leg('R')}</g>
    </g>
    <g data-p="upper">
      <g data-p="trunk">${torso}${head(id)}</g>
      <g data-p="shoulderL" transform="translate(93 234)">${arm('L')}</g>
      <g data-p="shoulderR" transform="translate(227 234)">${arm('R')}</g>
    </g>
  </g>
</svg>`);
}

// Head and shoulders.
//
// Coordinates are the pixels of the photo the drawing was made from (1790 wide,
// 2206 high). That way it can be laid over the photo and checked point by point.
// The photo itself is not part of this project. Skin, hair and cloth come from
// shapes-large.ts or shapes-small.ts. Everything that moves is drawn here: eyes,
// mouth, moustache and glasses. rig.ts scales the head down for the walking figure,
// and pose.ts moves the parts that carry `data-p` names.

import { brush, through, type Point } from './line.ts';
import { suit } from './suit.ts';

/** From photo pixels to the drawing units of rig.ts. */
export const FACE = { scale: 0.14, x: 29, y: -44 };

export const SKIN = { base: '#cb8a64', light: '#dfa47d', glow: '#f2c6a4', shade: '#a56749', deep: '#6f3c2a', dark: '#43211a' };
export const SUIT = { base: '#2b50a0', light: '#3b67bd', glow: '#5c88d6', shade: '#21408a', dark: '#172d63' };
export const SHIRT = { base: '#f6f8fb', shade: '#ccd4e2', line: '#a4afc5' };
export const TIE = { base: '#1c2a55', light: '#35497f', dark: '#0f1836' };

/** The traced layers. Each is a piece of SVG, except `hair` and `base`. */
export interface Shapes {
  /** Outline of the hair, and the lighter locks inside it. */
  hair: string;
  locks: string;
  /** The darkest skin colour, and the lighter tones that build the face on top of it. */
  base: string;
  skin: string;
  /** Shade around the eyes and along the jaw. */
  sockets: string;
  jaw: string;
  browL: string;
  browR: string;
  moustache: string;
  neck: string;
  ears: string;
  /** How far the skin tones melt into each other, in photo pixels. 0 leaves them crisp. */
  melt?: number;
}

const C = {
  hair: '#15131a',
  brow: '#1c1212',
  beard: '#1d1110',
  lash: '#180d0c',
  frame: '#23253d',
  frameLight: '#4a5178',
  frameGlint: '#dfe5f5',
  teeth: '#f7f1ea',
  lidL: '#a4674a',
  lidR: '#c88d68',
  whiteL: '#cfc3b9',
  whiteR: '#e0d6cc',
  mouth: '#43191a',
  lipLine: '#4b211f',
};

const outline =
  'M919 402c33-3 66 4 99 8c26 3 54 4 80 11c26 8 103 45 122 63c13 14 22 32 31 48c12 21 27 43 36 66c11 33 10 72 14 107c15 149 5 380-49 519c-36 91-123 206-212 250c-32 15-67 22-102 22c-74 1-134-32-191-76c-23-17-45-33-63-55c-40-48-72-112-91-172c-45-137-40-349-19-491c5-34 6-72 19-104c9-21 23-40 35-59c10-16 20-33 33-46c14-14 33-23 50-33c21-13 43-28 66-37c32-12 106-19 142-21z';

/** Shade or light without an edge: centre, half width, half height, angle and strength. */
const soft = (id: string, x: number, y: number, rx: number, ry: number, angle: number, alpha: number) =>
  `<ellipse fill="url(#${id})" opacity="${alpha}" rx="${rx}" ry="${ry}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
const softly = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset=".45" stop-color="${color}" stop-opacity=".7"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const fade = (id: string, ...stops: [at: number, color: string][]) =>
  `<linearGradient id="${id}" x2="0" y2="1">${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient>`;

// ------------------------------------------------------------------- eyes

/** Centre of each eye. Everything inside an eye is measured from there. */
const EYES = { L: [738, 899], R: [1122, 893] } as const;

/** The opening between the lids. */
const OPENING: Record<'L' | 'R', Point[]> = {
  L: [[-76, 14], [-62, -1], [-38, -15], [-10, -24], [14, -24], [38, -15], [56, -2], [66, 9], [48, 16], [26, 24], [0, 29], [-26, 28], [-50, 23]],
  R: [[-82, 9], [-66, -4], [-42, -18], [-16, -26], [8, -28], [36, -21], [60, -8], [80, 9], [62, 20], [40, 28], [12, 32], [-18, 30], [-46, 23], [-66, 14]],
};
/** The upper lashes, open and shut. eyelid() moves them from one to the other. */
const LASHES: Record<'L' | 'R', { open: Point[]; shut: Point[]; width: number[] }> = {
  L: {
    open: [[-100, 19], [-84, 4], [-63, -9], [-38, -20], [-10, -27.5], [16, -28], [42, -20], [64, -6], [80, 8]],
    shut: [[-100, 21], [-84, 25], [-63, 29], [-38, 32], [-10, 33], [16, 32], [42, 27], [64, 19], [80, 10]],
    width: [1, 9, 12, 12, 13, 13, 11, 7, 1],
  },
  R: {
    open: [[-94, 9], [-79, -4], [-57, -17], [-30, -28], [-2, -33], [26, -31], [54, -20], [80, -3], [102, 17]],
    shut: [[-94, 11], [-79, 17], [-57, 26], [-30, 33], [-2, 36], [26, 35], [54, 30], [80, 24], [102, 20]],
    width: [1, 7, 11, 13, 13, 12, 12, 9, 1],
  },
};
const FOLDS: Record<'L' | 'R', { crease: Point[]; under: Point[] }> = {
  L: { crease: [[-80, -14], [-50, -33], [-10, -43], [30, -40], [68, -25], [88, -10]], under: [[-74, 18], [-50, 28], [-26, 34], [0, 35], [28, 29], [54, 18]] },
  R: { crease: [[-88, -9], [-60, -30], [-24, -43], [18, -46], [60, -36], [90, -18], [106, 2]], under: [[-66, 20], [-44, 30], [-16, 37], [12, 39], [42, 34], [70, 20]] },
};

/** The skin above the lashes and the lashes themselves, for `shut` between 0 and 1. */
export function eyelid(side: 'L' | 'R', shut: number): [lid: string, lash: string] {
  const { open, shut: closed, width } = LASHES[side];
  const line = open.map(([x, y], i): Point => [x + (closed[i]![0] - x) * shut, y + (closed[i]![1] - y) * shut]);
  const lid = shut < 0.02 ? '' : `${through(line, false)}L110 -70H-110z`;
  return [lid, brush(line, width)];
}

const eye = (id: string, side: 'L' | 'R') => {
  const [x, y] = EYES[side];
  const { crease, under } = FOLDS[side];
  const opening = through(OPENING[side], true, [0, 7]);
  const shadow = LASHES[side].open.map(([a, b]): Point => [a, b + 7]);
  return `
  <g transform="translate(${x} ${y})">
    <clipPath id="eye${side}-${id}"><path d="${opening}"/></clipPath>
    <path fill="${SKIN.dark}" opacity=".5" d="${brush(crease, crease.map((_, i) => 6 * Math.sin((Math.PI * i) / (crease.length - 1))))}"/>
    <path fill="${SKIN.deep}" opacity=".55" d="${brush(under, [1, 4, 5, 5, 4, 1])}"/>
    <g data-p="eye${side}">
      <path fill="${side === 'L' ? C.whiteL : C.whiteR}" d="${opening}"/>
      <g clip-path="url(#eye${side}-${id})">
        <g fill="#5a3226" opacity=".34"><circle cx="${side === 'L' ? -80 : -88}" cy="8" r="32"/><circle cx="${side === 'L' ? 70 : 86}" cy="8" r="28"/></g>
        <g data-p="iris${side}">
          <circle r="36" fill="#180c0a"/>
          <circle r="31" cy="1" fill="#301a13"/>
          <path fill="#5d3723" d="M-25 7C-20 33 20 33 25 7C14 20 -14 20 -25 7Z"/>
          <circle r="17" fill="#0c0605"/>
        </g>
        <path fill="${C.lash}" opacity=".42" d="${brush(shadow, [22, 22, 22, 22, 22, 22, 22, 22, 22])}"/>
        <g data-p="glint${side}"><ellipse cx="13" cy="-12" rx="9" ry="8" fill="#fff"/><circle cx="-13" cy="14" r="4.5" fill="#fff" opacity=".4"/></g>
        <path data-p="lid${side}" fill="${side === 'L' ? C.lidL : C.lidR}" d=""/>
      </g>
      <path data-p="lash${side}" fill="${C.lash}" d="${eyelid(side, 0)[1]}"/>
    </g>
  </g>`;
};

// ------------------------------------------------------------------ mouth

/** Centre of the mouth. */
export const MOUTH = [936, 1268] as const;

/** Three lines across a closed mouth: how far out, as a share of its half width, and how high. */
const LIPS: Record<'over' | 'between' | 'below', Point[]> = {
  over: [[-1, 0], [-0.88, -6], [-0.74, -13], [-0.58, -22], [-0.44, -31], [-0.32, -38], [-0.21, -37], [-0.1, -30], [0.01, -26], [0.11, -30], [0.21, -36], [0.32, -37], [0.44, -30], [0.6, -19], [0.76, -10], [0.9, -4], [1, 0]],
  between: [[-1, 0], [-0.86, 3], [-0.68, 4], [-0.5, 1], [-0.33, 1], [-0.17, 5], [0, 7], [0.17, 4], [0.33, 0], [0.5, 1], [0.68, 4], [0.86, 4], [1, 0]],
  below: [[-1, 0], [-0.92, 7], [-0.78, 20], [-0.6, 35], [-0.4, 47], [-0.2, 54], [0, 56], [0.2, 55], [0.4, 49], [0.6, 38], [0.78, 22], [0.92, 8], [1, 0]],
};

/** `w` is half the width, `open` the gap and `smile` how far the corners are lifted. */
export function lips(w: number, open: number, smile: number) {
  // A narrow mouth has flatter lips, and so has a smiling one.
  const full = Math.min(1, 0.35 + w / 215) * (1.12 - Math.max(0, smile) * 0.004);
  const line = (points: Point[], gap: number, height = full) =>
    points.map(([s, y]): Point => {
      const out = Math.abs(s);
      return [s * w, y * height - smile * out ** 2.3 + gap * Math.sqrt(Math.max(0, 1 - out ** 2.4))];
    });
  const up = -open * 0.3;
  const down = open * 0.7;
  const over = line(LIPS.over, up * 0.9);
  const top = line(LIPS.between, up, 1);
  const low = line(LIPS.between, down, 1);
  const below = line(LIPS.below, down);
  const parted = open > 4;
  const bite = Math.min(open * 0.42, 27);
  return {
    lipTop: through([...over, ...top.slice(1, -1).reverse()], true, [0, over.length - 1]),
    lipLow: through([...low, ...below.slice(1, -1).reverse()], true, [0, low.length - 1]),
    lipLine: parted ? '' : brush(top, [1, 8, 8.5, 5.5, 4, 3.5, 3.5, 3.5, 4, 5, 7.5, 7, 1]),
    mouthIn: parted ? through([...top, ...low.slice(1, -1).reverse()], true, [0, top.length - 1]) : '',
    teeth: open > 16 && w > 70 ? through([...top.slice(2, -2), ...top.slice(2, -2).reverse().map(([x, y]): Point => [x * 0.94, y + bite])], true, [0, 8, 9, 17]) : '',
    /** Where the lower lip has moved to. */
    drop: down,
  };
}

// -------------------------------------------------------------- moustache

const moustache = (id: string, s: Shapes) => `
  <g data-p="moustache">
    ${soft(`beard-${id}`, 852, 1206, 84, 24, -24, 0.3)}${soft(`beard-${id}`, 1020, 1206, 84, 24, 24, 0.28)}
    <g fill="${C.beard}">${s.moustache}</g>
  </g>`;

// ---------------------------------------------------------------- glasses

const frame =
  'M512 850C518 844 534 848 546 846C558 844 569 839 585 836C601 833 621 829 640 827C659 824 680 822 700 822C720 822 741 823 760 825C779 827 797 832 812 835C827 838 838 843 850 846C862 849 869 851 882 853C895 855 917 857 930 857C943 857 952 857 962 856C972 855 978 852 988 849C998 846 1008 842 1020 838C1032 834 1046 830 1060 827C1074 824 1088 821 1105 820C1122 819 1141 818 1160 818C1179 818 1200 819 1220 820C1240 822 1261 824 1280 827C1299 830 1323 833 1334 836C1345 839 1346 839 1348 842C1350 845 1350 848 1349 853C1347 858 1343 866 1339 871C1335 876 1328 879 1325 884C1321 889 1320 893 1318 902C1316 911 1316 927 1314 940C1312 953 1308 970 1304 983C1300 996 1294 1008 1287 1019C1280 1030 1272 1040 1262 1047C1252 1054 1242 1059 1230 1064C1218 1069 1204 1072 1190 1075C1176 1078 1160 1080 1145 1080C1130 1080 1114 1079 1100 1077C1086 1075 1073 1071 1062 1066C1051 1061 1043 1056 1036 1049C1029 1042 1025 1033 1019 1022C1013 1011 1007 997 1001 985C995 973 990 961 986 950C982 939 979 929 975 921C971 913 967 905 962 900C957 895 951 892 946 890C941 888 935 888 930 888C925 888 919 888 914 890C909 892 903 895 899 902C895 909 891 920 888 930C884 940 882 951 878 962C874 973 870 985 866 996C862 1007 857 1018 851 1027C845 1036 840 1043 832 1050C824 1057 815 1062 805 1067C795 1071 784 1074 770 1077C756 1080 735 1082 720 1083C705 1084 693 1083 680 1082C667 1081 652 1078 640 1075C628 1072 616 1067 606 1062C596 1057 589 1051 582 1043C575 1035 570 1024 565 1013C560 1002 556 990 553 978C550 966 548 952 546 940C544 928 544 917 542 908C540 899 539 892 535 887C531 882 524 880 520 877C516 874 512 872 511 867C510 862 506 853 512 850Z';
const lensL: Point[] = [[600, 849], [640, 840], [700, 836], [760, 838], [808, 848], [843, 862], [861, 881], [868, 908], [867, 942], [860, 978], [848, 1010], [831, 1036], [806, 1056], [772, 1068], [720, 1073], [670, 1070], [631, 1060], [604, 1043], [585, 1015], [571, 980], [562, 940], [558, 905], [562, 881], [576, 861]];
const lensR: Point[] = [[1005, 873], [1021, 858], [1046, 846], [1081, 836], [1121, 830], [1170, 828], [1218, 831], [1254, 838], [1280, 850], [1296, 869], [1302, 896], [1301, 931], [1293, 970], [1279, 1005], [1260, 1033], [1234, 1053], [1199, 1065], [1150, 1071], [1101, 1067], [1063, 1054], [1037, 1035], [1017, 1004], [1003, 969], [996, 934], [995, 905], [998, 886]];
const lenses = through(lensL) + through(lensR);

const glasses = (id: string) => `
  <clipPath id="lens-${id}"><path d="${lenses}"/></clipPath>
  <g clip-path="url(#lens-${id})">
    <path fill="#eef3ff" opacity=".06" d="M540 800H1340V1100H540Z"/>
    <path fill="#fff" opacity=".12" d="M1168 810H1330V905L1262 960L1120 1090H1040ZM700 810H770L610 1090H540Z"/>
    <path fill="none" stroke="#f2f4fb" stroke-width="8" opacity=".6" d="M559 893C557 960 575 1040 632 1062C700 1080 780 1076 822 1046C846 1024 860 985 866 950M1010 996C1030 1044 1070 1066 1140 1072C1210 1072 1262 1046 1284 1000C1300 960 1304 920 1301 886"/>
  </g>
  <path fill="${C.frame}" fill-rule="evenodd" d="${frame}${lenses}"/>
  <path fill="${C.frameLight}" d="${brush([[566, 848], [620, 836], [700, 829], [770, 832], [822, 843], [858, 856]], [1, 5, 6, 6, 5, 1])}${brush([[1002, 858], [1050, 838], [1110, 826], [1180, 823], [1250, 829], [1310, 838]], [1, 5, 6, 6, 5, 1])}${brush([[552, 900], [555, 950], [568, 1000], [592, 1042], [630, 1066], [690, 1077]], [1, 4, 5, 5, 4, 1])}${brush([[1040, 1048], [1085, 1069], [1145, 1075], [1205, 1069], [1262, 1040], [1294, 990], [1308, 935]], [1, 4, 5, 5, 5, 4, 1])}M1306 846L1340 848L1331 868L1314 880C1310 868 1306 856 1298 848Z"/>
  <path fill="${C.frameGlint}" d="${brush([[1096, 820], [1160, 818], [1220, 820], [1280, 827], [1342, 838]], [1, 5, 6, 5, 1])}${brush([[806, 834], [846, 845], [880, 853]], [1, 4, 1])}${brush([[944, 857], [966, 855], [990, 848], [1012, 841]], [1, 4, 4, 1])}"/>`;

// ------------------------------------------------------------------- head

const NOSTRILS =
  'M852 1140C855 1125 874 1119 890 1126C898 1130 901 1137 896 1143C882 1137 866 1137 852 1140ZM968 1142C966 1131 974 1123 986 1122C998 1122 1007 1130 1006 1140C994 1136 980 1137 968 1142Z';

const features = (id: string, s: Shapes) => {
  // The mouth of the pose `rest` in pose.ts, for pages without JavaScript.
  const m = lips(158, 0, 36);
  return `
  <path fill="#2c120d" opacity=".78" d="${NOSTRILS}"/>
  ${soft(`dim-${id}`, 778, 1184, 19, 64, 36, 0.22)}${soft(`dim-${id}`, 1092, 1180, 20, 62, -36, 0.14)}
  <g data-p="browL" fill="${C.brow}">${s.browL}</g>
  <g data-p="browR" fill="${C.brow}">${s.browR}</g>
  ${eye(id, 'L')}
  ${eye(id, 'R')}
  ${moustache(id, s)}
  <g data-p="mouth" transform="translate(${MOUTH.join(' ')})">
    <g data-p="chin">${soft(`dim-${id}`, 0, 72, 88, 22, 0, 0.7)}</g>
    <path data-p="mouthIn" fill="${C.mouth}" d=""/>
    <path data-p="teeth" fill="${C.teeth}" d=""/>
    <path data-p="lipLow" fill="url(#low-${id})" d="${m.lipLow}"/>
    <path data-p="lipTop" fill="url(#top-${id})" d="${m.lipTop}"/>
    <g data-p="lipGlow">${soft(`glow-${id}`, -30, 30, 38, 15, 4, 0.3)}${soft(`glow-${id}`, 42, 28, 46, 16, -5, 0.45)}</g>
    <path data-p="lipLine" fill="${C.lipLine}" d="${m.lipLine}"/>
  </g>`;
};

/** Hair beside the ears, thinner towards the jaw: a soft shade with the hair itself on top. */
const sideburns = {
  soft: `<path fill="${C.hair}" opacity=".5" d="${brush([[572, 850], [574, 920], [576, 1000], [582, 1070], [594, 1130], [606, 1180]], [1, 34, 40, 32, 18, 1])}${brush([[1306, 850], [1306, 920], [1302, 1000], [1293, 1070], [1281, 1126], [1270, 1170]], [1, 26, 30, 25, 15, 1])}"/>`,
  crisp: `<path fill="${C.hair}" d="${brush([[560, 850], [562, 920], [563, 1000], [570, 1066], [579, 1112], [590, 1160]], [1, 28, 28, 19, 11, 1])}${brush([[1314, 850], [1314, 920], [1310, 990], [1302, 1050], [1293, 1100], [1283, 1150]], [1, 20, 22, 16, 9, 1])}"/>`,
};
/** Curls that show below the glasses. */
const curls = `
  <g data-p="curls"><path fill="${C.hair}" d="${through([[1304, 826], [1352, 838], [1366, 916], [1358, 950], [1364, 984], [1350, 1018], [1352, 1044], [1336, 1062], [1322, 1046], [1328, 1018], [1318, 984], [1322, 940]], true, [7])}"/>
  <path fill="#4d4854" d="${brush([[1340, 900], [1350, 930], [1342, 966], [1348, 992], [1338, 1026]], [1, 5, 6, 5, 1])}"/></g>`;

const toUnits = `matrix(${FACE.scale} 0 0 ${FACE.scale} ${FACE.x} ${FACE.y})`;

/** The shapes with the id of this drawing filled in. */
const named = (id: string, shapes: Shapes): Shapes => ({
  ...shapes,
  neck: shapes.neck.replaceAll('~', id),
  ears: shapes.ears.replaceAll('~', id),
});

/** The head in the units of rig.ts. `id` keeps clip paths unique on a page. */
export const head = (id: string, shapes: Shapes) => {
  const s = named(id, shapes);
  return `
  <g data-p="head"><g transform="${toUnits}">
    ${softly(`beard-${id}`, C.beard)}${softly(`dim-${id}`, SKIN.deep)}${softly(`glow-${id}`, '#fbd6cc')}
    ${fade(`top-${id}`, [0, '#b67a6b'], [0.5, '#a0645a'], [1, '#7a423b'])}${fade(`low-${id}`, [0, '#a4625a'], [0.32, '#c3837a'], [0.72, '#ba786e'], [1, '#985a51'])}
    ${shapes.melt ? `<filter id="melt-${id}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${shapes.melt}"/></filter>` : ''}
    <clipPath id="face-${id}"><path d="${outline}"/></clipPath>
    <path data-p="hairBack" fill="${C.hair}" d="M640 520C560 620 520 760 520 900L540 1040L600 1080H1270L1330 1000L1340 800C1330 660 1300 560 1240 500Z"/>
    <g data-p="ears">${s.ears}</g>
    ${curls}
    <g clip-path="url(#face-${id})">
      <g${shapes.melt ? ` filter="url(#melt-${id})"` : ''}>
        <path fill="${s.base}" d="${outline}"/>
        <g data-p="skin">${s.skin}<g fill="#3d1c13">${s.sockets}</g></g>
        <g fill="#2a1712">${s.jaw}</g>
        ${sideburns.soft}
        <path data-p="shade" fill="${SKIN.deep}" opacity=".34" fill-rule="evenodd" d="${frame}${lenses}"/>
        <g data-p="fringe" fill="${SKIN.dark}">${[44, 29, 17, 8].map((y) => `<g opacity=".14"><use href="#hair-${id}" y="${y}"/></g>`).join('')}</g>
      </g>
      ${sideburns.crisp}
      <g data-p="features">${features(id, s)}</g>
    </g>
    <g data-p="hairFront">
      <clipPath id="locks-${id}"><use href="#hair-${id}"/></clipPath>
      <g fill="${C.hair}"><path id="hair-${id}" d="${s.hair}"/></g>
      <g clip-path="url(#locks-${id})">${s.locks}</g>
    </g>
    <g data-p="glasses">${glasses(id)}</g>
  </g></g>`;
};

const tidy = (svg: string) => svg.replace(/\s*\n\s*/g, '');

/** A part of the bust, given in photo pixels: left, top, width and height. In a box of
    another shape all of it stays in view and stands on the lower edge. */
type Crop = [number, number, number, number];

export function bust(id: string, crop: Crop, shapes: Shapes, className = 'rig'): string {
  const n = (v: number) => Math.round(v * 100) / 100;
  const [x, y, w, h] = crop;
  const box = [n(x * FACE.scale + FACE.x), n(y * FACE.scale + FACE.y), n(w * FACE.scale), n(h * FACE.scale)];
  const cloth = suit(id, named(id, shapes));
  return tidy(`<svg class="${className}" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
  <g data-p="body"><g data-p="upper"><g data-p="shoulders" transform="${toUnits}">${cloth}</g>${head(id, shapes)}</g></g>
</svg>`);
}

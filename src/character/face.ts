// Justin's head and shoulders.
//
// Coordinates are the pixels of the photo the drawing was made from (1790 wide,
// 2206 high). That way it can be laid over the photo and checked point by point.
// The photo itself is not part of this project. rig.ts scales the head down for
// the walking figure, and pose.ts moves the parts that carry `data-p` names.

/** From photo pixels to the drawing units of rig.ts. */
export const FACE = { scale: 0.165, x: 6, y: -49.3 };

export const SKIN = { base: '#cb926b', light: '#dda47c', glow: '#ebbc96', shade: '#a56d4c', deep: '#784831', dark: '#4d2d24' };
export const SUIT = { base: '#34333a', light: '#45444d', dark: '#232228' };
export const SHIRT = { base: '#f7f6f2', shade: '#cdd0d8', line: '#a9adba' };
export const TIE = { base: '#2a3355', light: '#3d4a78', dark: '#1d2440' };

const C = {
  hair: '#1a171b',
  hairMid: '#343034',
  hairLight: '#625b5e',
  brow: '#231b1b',
  lash: '#241818',
  beard: '#2c1c17',
  frame: '#1b1d36',
  frameLight: '#4c5688',
  frameGlint: '#a7aeca',
  reflection: '#d8b4d4',
  teeth: '#f5ede5',
  lidL: '#935f43',
  lidR: '#bd8963',
  whiteL: '#cdbdae',
  whiteR: '#dacdc0',
  iris: '#25150f',
  irisLow: '#4d2f22',
  pupil: '#0e0807',
  lipTop: '#985f50',
  lipLow: '#c67f76',
  lipGlow: '#d99b91',
  lipLine: '#63322a',
  mouth: '#4a1d1b',
};

const round = Math.round;

/** A lock of hair: a curve that swells to `w` near the middle and ends in a point. */
function lock(points: string, w: number): string {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = points.split(/[ ,]+/).map(Number) as [number, number, number, number, number, number, number, number];
  const side = (ax: number, ay: number, bx: number, by: number) => {
    const d = Math.hypot(bx - ax, by - ay) || 1;
    return [((ay - by) / d) * w, ((bx - ax) / d) * w] as const;
  };
  const a = side(x0, y0, x2, y2);
  const b = side(x1, y1, x3, y3);
  return (
    `M${x0} ${y0}` +
    `C${round(x1 + a[0])} ${round(y1 + a[1])} ${round(x2 + b[0])} ${round(y2 + b[1])} ${x3} ${y3}` +
    `C${round(x2 - b[0])} ${round(y2 - b[1])} ${round(x1 - a[0])} ${round(y1 - a[1])} ${x0} ${y0}Z`
  );
}
/** Single strands on both sides of each lock, `gap` apart. */
const strands = (color: string, w: number, gap: number, ...list: string[]) => {
  const beside = list.flatMap((points) => {
    const p = points.split(/[ ,]+/).map(Number) as [number, number, number, number, number, number, number, number];
    const d = Math.hypot(p[6] - p[0], p[7] - p[1]) || 1;
    const [nx, ny] = [(p[1] - p[7]) / d, (p[6] - p[0]) / d];
    return [-1.1, -0.45, 0.55, 1.2].map((k) => lock(p.map((v, i) => round(v + (i % 2 ? ny : nx) * gap * k)).join(' '), w));
  });
  return `<path fill="${color}" d="${beside.join('')}"/>`;
};
const locks = (color: string, w: number, ...list: string[]) => `<path fill="${color}" d="${list.map((p) => lock(p, w)).join('')}"/>`;

// ------------------------------------------------------------------- hair

/** The outline over the head, from the right ear to the left. Both hair layers share it. */
const crown =
  'M1384 584C1380 510 1362 462 1330 424C1290 380 1262 330 1204 290C1150 258 1090 246 1053 262C1050 250 1042 240 1025 233' +
  'C966 196 880 186 802 219C730 262 682 276 634 308C612 326 590 336 560 366C510 430 466 500 460 570';

/** Hair behind the face, with the curls beside the ears. */
const hairBack = `
  <path class="rim" fill="${C.hair}" d="${crown}C462 590 456 598 440 602C410 612 402 650 420 676C428 690 410 694 398 706C366 736 372 784 410 800C398 812 400 822 414 838C386 842 360 832 344 806C346 862 380 894 420 890C416 900 404 906 384 904C392 934 424 938 446 926C462 958 486 976 512 975C520 985 500 990 504 1000C506 1030 530 1052 552 1058L640 1000H1240L1318 1060C1330 1064 1340 1060 1350 1040C1366 1006 1350 976 1354 954C1376 950 1388 926 1380 906C1390 884 1424 876 1422 838C1418 812 1396 800 1404 786C1428 762 1426 722 1398 712C1398 690 1416 686 1426 660C1440 622 1416 588 1384 584Z"/>
  ${locks(C.hairMid, 17, '446 630,400 670,456 712,430 770', '432 770,466 822,530 804,566 770', '462 850,440 900,506 920,494 966', '1394 604,1430 640,1364 668,1386 716', '1400 736,1414 770,1360 790,1396 850', '1372 876,1384 920,1330 940,1348 1010')}
  ${locks(C.hairLight, 5, '432 640,398 672,440 700,422 748', '468 846,452 890,498 908,490 950', '1404 612,1424 644,1374 668,1392 706', '1404 750,1410 776,1372 796,1398 840')}`;

/** Hair over the head: waves swept back from the forehead and away from the parting. */
const hairFront = `
  <path class="rim" fill="none" d="${crown}"/>
  <path fill="${C.hair}" d="${crown}C450 660 470 760 520 850C540 860 574 850 594 806C622 740 636 685 652 615C668 520 746 449 845 436C880 434 908 458 932 474C954 462 976 452 1004 450C1070 450 1146 488 1186 548C1220 590 1222 640 1230 690C1236 735 1264 760 1275 812C1282 830 1290 840 1310 850C1340 760 1384 660 1384 584Z"/>
  ${locks(C.hairMid, 15, '1036 252,950 200,850 226,660 330', '1066 372,1080 310,1120 280,1180 296', '520 480,492 560,520 640,546 750')}
  ${locks(C.hairMid, 25, '806 432,700 410,606 470,606 630', '900 386,872 280,790 236,680 316', '964 446,990 350,944 270,866 262', '848 404,780 330,720 316,640 366', '1206 480,1276 560,1290 640,1340 716', '596 410,530 530,600 640,584 780', '1100 404,1130 340,1176 310,1236 340', '1152 446,1210 396,1280 420,1330 520', '1030 386,1044 310,1010 250,920 226', '1240 590,1296 680,1276 740,1304 830')}
  ${locks(C.hairLight, 5, '786 432,694 418,622 480,614 590', '890 372,858 286,792 254,716 304', '956 436,974 350,934 286,884 276', '828 392,770 336,722 330,668 366', '1220 502,1272 568,1288 636,1326 690', '600 430,548 530,592 630,588 730', '1096 398,1124 344,1166 322,1210 336', '1160 440,1208 408,1262 424,1306 484', '1018 372,1026 310,998 262,944 240', '1250 612,1290 684,1282 736,1302 800')}
  ${strands(C.hairLight, 1.5, 20, '786 432,694 418,622 480,614 590', '890 372,858 286,792 254,716 304', '956 436,974 350,934 286,884 276', '828 392,770 336,722 330,668 366', '1220 502,1272 568,1288 636,1326 690', '600 430,548 530,592 630,588 730', '1096 398,1124 344,1166 322,1210 336', '1160 440,1208 408,1262 424,1306 484', '1018 372,1026 310,998 262,944 240', '1250 612,1290 684,1282 736,1302 800')}`;

// ------------------------------------------------------------------- face

const faceShape =
  'M601 800C612 740 636 690 644 615C654 520 742 440 850 430C980 420 1130 430 1196 532C1236 590 1228 660 1246 710C1262 760 1278 800 1290 864C1300 960 1296 1060 1279 1152C1264 1214 1234 1272 1194 1332C1154 1390 1104 1438 1048 1470C1000 1496 930 1504 880 1489C824 1469 768 1430 720 1390C686 1360 664 1336 646 1310C616 1262 598 1216 585 1160C566 1080 560 960 575 880Z';

const frame =
  'M514 850C516 840 524 834 536 833C620 825 700 820 760 828C830 838 880 858 932 858C985 856 1040 834 1112 820C1180 812 1270 820 1330 829C1345 832 1350 838 1348 850L1343 872C1338 888 1326 894 1323 910C1320 950 1314 985 1302 1012C1286 1048 1240 1071 1192 1077C1150 1082 1110 1080 1080 1069C1030 1048 1010 998 994 950C980 912 962 889 931 889C903 889 893 912 880 950C866 998 850 1044 812 1065C770 1083 700 1085 650 1075C600 1061 574 1028 560 982C550 950 546 920 542 902C538 888 524 884 520 870Z';
const lenses =
  'M703 839C760 838 802 848 838 861C872 874 870 902 862 942C850 992 838 1026 808 1052C778 1070 700 1072 654 1062C610 1050 594 1016 581 982C570 942 562 910 573 880C586 849 640 841 703 839Z' +
  'M1112 838C1170 832 1222 834 1262 842C1290 848 1301 866 1300 890C1298 942 1293 976 1279 1010C1263 1044 1230 1059 1190 1065C1140 1069 1092 1067 1062 1050C1030 1024 1014 982 1002 942C992 905 999 882 1026 865C1052 851 1080 842 1112 838Z';

/** Only the lobes show. The curls cover the rest. */
const ears = `
  <path fill="${SKIN.shade}" d="M552 1034C526 1040 520 1072 528 1106C534 1136 546 1160 564 1160C582 1160 592 1150 590 1120L584 1034Z"/>
  <path fill="${SKIN.light}" d="M1288 1030C1318 1028 1328 1046 1325 1074C1321 1108 1308 1148 1284 1156C1266 1156 1262 1140 1268 1110Z"/>
  <path fill="${SKIN.shade}" d="M1300 1040C1312 1050 1306 1096 1286 1130C1284 1100 1290 1070 1288 1040Z"/>`;

/** Skin from the left edge of the face to the right one. */
const TONES = [
  [0, '#8f5d41'],
  [0.12, '#a66e4d'],
  [0.27, '#c0875f'],
  [0.42, '#cf966e'],
  [0.68, '#dfa77f'],
  [0.88, '#d59d75'],
  [1, '#bd8562'],
] as const;

/** Shade or light without an edge: centre, half width, half height, angle and strength. */
const soft = (id: string, x: number, y: number, rx: number, ry: number, angle: number, alpha: number) =>
  `<ellipse fill="url(#${id})" opacity="${alpha}" rx="${rx}" ry="${ry}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
const softly = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset=".45" stop-color="${color}" stop-opacity=".75"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

/**
 * Light comes from the right, as in the photo. That side of the forehead and the cheek
 * are lit. The other half is in shade below the brow, with one lit patch on the cheek,
 * and darkest along the jaw.
 */
const face = (id: string) => `
  <linearGradient id="tone-${id}" gradientUnits="userSpaceOnUse" x1="610" x2="1290">${TONES.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient>
  ${softly(`beard-${id}`, C.beard)}${softly(`light-${id}`, SKIN.glow)}${softly(`lit-${id}`, SKIN.base)}${softly(`dim-${id}`, SKIN.deep)}
  <path fill="url(#tone-${id})" d="${faceShape}"/>
  <clipPath id="face-${id}"><path d="${faceShape}"/></clipPath>
  <g clip-path="url(#face-${id})">
    ${soft(`light-${id}`, 1076, 636, 150, 140, 0, 0.6)}
    <path fill="${SKIN.light}" opacity=".8" d="M1010 940C1070 1000 1160 996 1244 950C1268 1010 1270 1080 1254 1146C1236 1196 1200 1240 1166 1254C1130 1240 1088 1212 1064 1180C1046 1150 1052 1110 1040 1070C1020 1030 1004 990 1010 940Z"/>
    ${soft(`light-${id}`, 1130, 1130, 84, 60, 0, 0.5)}
    <path fill="${SKIN.shade}" opacity=".9" d="M540 790H846C876 816 902 870 900 940C900 1000 872 1060 866 1110C860 1150 872 1180 858 1212C842 1250 806 1262 800 1300C798 1350 826 1398 884 1430C950 1462 1036 1456 1100 1412C1156 1372 1214 1290 1268 1176L1300 1300L1200 1560H540Z"/>
    ${soft(`lit-${id}`, 738, 1106, 84, 124, -8, 0.62)}
    <path fill="${SKIN.deep}" opacity=".42" d="M540 780H640C612 850 610 930 622 1010C630 1090 664 1150 690 1210C716 1270 730 1330 780 1376C840 1426 920 1460 1000 1462C1046 1462 1084 1444 1112 1424L1100 1560H540Z"/>
    <path fill="${C.beard}" opacity=".4" d="M1276 1140C1262 1206 1234 1270 1194 1326C1152 1386 1104 1434 1046 1462C1000 1482 930 1486 870 1470C836 1460 806 1446 776 1434L760 1560H1300V1140Z"/>
    <path fill="${C.hair}" opacity=".85" d="M548 890C552 960 566 1010 582 1052C592 1080 598 1104 602 1130C586 1106 568 1072 558 1030C548 990 544 940 548 890ZM1318 890C1314 960 1306 1010 1294 1056C1288 1084 1284 1104 1280 1122C1277 1098 1282 1060 1290 1020C1300 980 1310 940 1318 890Z"/>
  </g>`;

// --------------------------------------------------------------- features

/** Centre of each eye. Everything inside an eye is measured from there. */
const EYES = { L: [738, 901], R: [1122, 895] } as const;

/** The outer corners sit lower than the inner ones. */
const eyeShape = {
  L: 'M-74 14C-62 0 -36 -18 0 -19C28 -20 52 -12 70 0C52 10 34 22 -4 28C-32 30 -58 24 -74 14Z',
  R: 'M-79 2C-58 -8 -34 -22 0 -23C32 -24 60 -12 78 8C60 24 34 30 4 29C-26 28 -56 18 -79 2Z',
};

/** Upper lash line, open and shut. eyelid() blends the two. */
const LASH = {
  L: [
    [-86, 18, -66, -6, -40, -31, -2, -31, 28, -31, 54, -15, 72, 1, 52, -10, 28, -19, 0, -19, -34, -18, -60, -2, -74, 14],
    [-86, 18, -60, 24, -34, 29, -4, 28, 26, 26, 52, 14, 72, 1, 54, 22, 30, 36, -2, 38, -34, 39, -62, 32, -80, 22],
  ],
  R: [
    [-80, 3, -60, -11, -36, -33, -2, -34, 34, -36, 64, -21, 96, 14, 88, 13, 84, 11, 78, 8, 60, -11, 32, -23, 0, -23, -34, -22, -58, -8, -80, 3],
    [-80, 3, -58, 17, -30, 28, 0, 29, 32, 30, 64, 23, 94, 14, 90, 19, 88, 21, 82, 24, 58, 34, 32, 39, 2, 39, -30, 38, -58, 24, -80, 3],
  ],
} as const;

/** The skin above the lash line and the lash line itself, for `shut` between 0 and 1. */
export function eyelid(side: 'L' | 'R', shut: number): [lid: string, lash: string] {
  const [open, closed] = LASH[side];
  const v = open.map((a, i) => round(a + (closed[i]! - a) * shut));
  const curve = (from: number, to: number) => {
    let d = '';
    for (let i = from; i < to; i += 6) d += `C${v.slice(i, i + 6).join(' ')}`;
    return d;
  };
  const lash = `M${v[0]} ${v[1]}${curve(2, v.length)}Z`;
  const lid = shut < 0.02 ? '' : `M${v[0]} ${v[1]}${curve(2, 14)}L92 -60H-92Z`;
  return [lid, lash];
}

const eye = (id: string, side: 'L' | 'R') => {
  const [x, y] = EYES[side];
  const crease = side === 'L' ? 'M-92 -20C-72 -48 -8 -66 60 -32' : 'M-72 -22C-44 -46 40 -62 90 -20';
  return `
  <g transform="translate(${x} ${y})">
    <clipPath id="eye${side}-${id}"><path d="${eyeShape[side]}"/></clipPath>
    <path fill="none" stroke="${SKIN.dark}" stroke-width="6" stroke-linecap="round" opacity=".5" d="${crease}"/>
    <g data-p="eye${side}">
      <path fill="${side === 'L' ? C.whiteL : C.whiteR}" d="${eyeShape[side]}"/>
      <g clip-path="url(#eye${side}-${id})">
        <g data-p="iris${side}">
          <circle r="34" fill="${C.iris}"/>
          <path fill="${C.irisLow}" d="M-25 5C-18 31 18 31 25 5C13 18 -13 18 -25 5Z"/>
          <circle r="16" fill="${C.pupil}"/>
        </g>
        <path fill="${SKIN.dark}" opacity=".32" d="M-90 -50H90V8C50 -14 -50 -14 -90 14Z"/>
        <circle data-p="glint${side}" cx="12" cy="-10" r="6.5" fill="#f0eeee"/>
        <path data-p="lid${side}" fill="${side === 'L' ? C.lidL : C.lidR}" d=""/>
      </g>
      <path data-p="lash${side}" fill="${C.lash}" d="${eyelid(side, 0)[1]}"/>
    </g>
  </g>`;
};

/** Centre of the mouth. */
export const MOUTH = [933, 1266] as const;

/**
 * Two full lips around an opening. `w` is half the width, `open` the gap and
 * `smile` how far the corners are lifted.
 */
export function lips(w: number, open: number, smile: number) {
  const n = (v: number) => round(v);
  const c = -smile;
  const top = 7 - open * 0.28;
  const low = 7 + open * 0.72;
  // A narrow mouth has flatter lips.
  const full = Math.min(1, 0.35 + w / 215);
  const [peak, dip, under] = [top - 53 * full, top - 42 * full, low + 60 * full];
  const x = (share: number) => n(share * w);
  // The edge between two corners that passes through y in the middle.
  const edge = (s: number, y: number, from: number) =>
    `C${x(0.69 * s)} ${n(y - 5 + (from - y) * 0.2)} ${x(0.3 * s)} ${n(y + 1)} 0 ${n(y)}C${x(-0.3 * s)} ${n(y + 1)} ${x(-0.69 * s)} ${n(y - 5 + (from - y) * 0.2)}`;
  const parted = open > 4;
  return {
    lipTop:
      `M${x(-0.95)} ${n(c + 9)}C${x(-0.67)} ${n(c - 3)} ${x(-0.42)} ${n(peak + 4)} ${x(-0.22)} ${n(peak)}` +
      `C${x(-0.11)} ${n(peak)} ${x(-0.07)} ${n(dip)} 0 ${n(dip)}C${x(0.07)} ${n(dip)} ${x(0.11)} ${n(peak)} ${x(0.22)} ${n(peak)}` +
      `C${x(0.42)} ${n(peak + 4)} ${x(0.67)} ${n(c - 3)} ${x(0.95)} ${n(c + 9)}${edge(1, top, c + 9)} ${x(-0.95)} ${n(c + 9)}Z`,
    lipLow:
      `M${x(0.93)} ${n(c + 9)}${edge(1, low, c + 9)} ${x(-0.93)} ${n(c + 9)}` +
      `C${x(-0.72)} ${n(under - 27)} ${x(-0.37)} ${n(under)} 0 ${n(under)}C${x(0.37)} ${n(under)} ${x(0.72)} ${n(under - 27)} ${x(0.93)} ${n(c + 9)}Z`,
    lipLine: parted ? '' : `M${x(-1)} ${n(c)}C${x(-0.69)} ${n(top - 3)} ${x(-0.32)} ${n(top)} 0 ${n(top)}C${x(0.32)} ${n(top)} ${x(0.69)} ${n(top - 3)} ${x(1)} ${n(c)}`,
    mouthIn: parted ? `M${x(0.93)} ${n(c + 8)}${edge(1, top - 6, c + 8)} ${x(-0.93)} ${n(c + 8)}C${x(-0.6)} ${n(low + 6)} ${x(-0.3)} ${n(low + 8)} 0 ${n(low + 8)}C${x(0.3)} ${n(low + 8)} ${x(0.6)} ${n(low + 6)} ${x(0.93)} ${n(c + 8)}Z` : '',
    teeth:
      open > 16 && w > 70
        ? `M${x(0.74)} ${n(top - 6)}H${x(-0.74)}C${x(-0.6)} ${n(top + Math.min(open * 0.42, 26))} ${x(0.6)} ${n(top + Math.min(open * 0.42, 26))} ${x(0.74)} ${n(top - 6)}Z`
        : '',
    glow: n(low - 7),
  };
}

/** Single hairs, as start, two bends and end. */
const HAIRS = {
  /** The left half of the moustache: dark, and it ends just past the corner of the mouth. */
  moustache: [
    '914 1178,908 1186,900 1195,896 1206', '902 1177,893 1186,884 1196,879 1209', '889 1180,879 1189,870 1200,865 1213', '876 1185,866 1194,857 1205,852 1218',
    '864 1190,854 1199,845 1210,840 1223', '853 1196,843 1205,834 1216,829 1229', '843 1202,833 1211,825 1221,820 1234', '835 1208,825 1216,817 1227,813 1239',
    '827 1214,817 1222,809 1232,805 1243', '820 1220,811 1228,803 1237,798 1249',
    '812 1225,803 1234,795 1244,790 1255', '805 1231,796 1240,788 1249,782 1260', '799 1236,789 1245,781 1255,775 1267', '851 1192,838 1203,828 1216,824 1230', '870 1184,857 1196,848 1210,845 1224',
  ],
  browL: [
    '822 824,834 808,842 788,846 766', '832 828,846 810,852 790,852 770', '843 832,856 814,866 792,870 766', '852 835,868 819,874 799,872 780',
    '861 838,876 822,886 802,890 778', '870 842,884 828,890 812,889 796', '877 846,892 832,900 814,903 792', '806 818,818 802,826 784,828 762', '814 822,826 806,832 788,832 770', '700 760,690 752,678 748,664 748', '760 764,748 756,736 752,720 750', '640 778,632 772,624 772,614 778',
  ],
  browR: [
    '984 836,986 816,996 796,1012 780', '991 834,994 818,1003 802,1016 790', '1000 834,1004 814,1016 792,1034 775', '1008 832,1013 816,1023 801,1036 789',
    '1018 831,1024 810,1038 788,1056 772', '1028 828,1034 812,1046 796,1060 784', '977 830,977 814,985 797,997 784', '1040 824,1048 806,1062 788,1080 772', '1080 766,1096 756,1110 750,1130 750', '1140 752,1154 744,1172 742,1190 744', '1216 754,1230 762,1242 776,1250 792',
  ],
};
/** The same hair on the other side of the nose. */
const mirror = (points: string) => points.replace(/(\d+) (\d+)/g, (_, x, y) => `${1866 - x} ${y}`);
const hairs = (color: string, width: number, list: string[]) => `<path fill="${color}" d="${list.map((l) => lock(l, width)).join('')}"/>`;

const features = (id: string) => {
  const m = lips(140, 0, 13);
  return `
  <g fill="${SKIN.deep}">
    <path opacity=".5" d="M612 842C650 806 780 806 850 830C882 850 888 890 878 924C862 908 846 898 826 890C800 858 764 846 728 848C690 850 660 876 636 912C614 894 602 866 612 842Z"/>
    <path opacity=".36" d="M646 924C672 946 716 954 760 944C786 936 804 922 820 904C826 934 794 968 744 970C694 972 656 954 646 924Z"/>
    <path opacity=".34" d="M1002 902C992 870 1010 844 1040 832C1084 818 1136 816 1184 824C1218 832 1238 846 1252 868C1222 852 1190 848 1156 850C1110 854 1062 866 1040 890C1028 904 1012 918 1002 902Z"/>
    <path opacity=".24" d="M1032 904C1050 930 1090 944 1134 942C1172 940 1204 926 1222 910C1216 940 1172 964 1126 962C1076 960 1038 938 1032 904Z"/>
  </g>
  ${soft(`dim-${id}`, 934, 1196, 138, 46, 0, 0.42)}
  <g data-p="browL" fill="${C.brow}">
    ${soft(`beard-${id}`, 846, 802, 56, 34, 24, 0.72)}
    <path d="M603 816C606 790 636 764 680 753C728 745 776 754 812 768C834 778 846 794 842 812C832 820 816 817 796 811C756 797 716 793 676 795C646 798 622 806 603 816Z"/>
    ${hairs(C.brow, 1.9, HAIRS.browL)}
  </g>
  <g data-p="browR" fill="${C.brow}">
    ${soft(`beard-${id}`, 1022, 804, 60, 32, -24, 0.62)}
    <path d="M1256 819C1254 790 1236 762 1204 750C1164 742 1116 756 1074 768C1050 777 1030 790 1022 806C1024 820 1040 822 1060 816C1100 803 1150 794 1196 797C1222 800 1240 808 1256 819Z"/>
    ${hairs(C.brow, 1.9, HAIRS.browR)}
  </g>
  ${eye(id, 'L')}
  ${eye(id, 'R')}
  <g data-p="nose">
    <path fill="${SKIN.deep}" opacity=".62" d="M882 912C888 980 862 1036 836 1070C812 1100 818 1142 852 1150C884 1146 902 1164 936 1164C968 1164 986 1146 1012 1149C1030 1146 1044 1132 1046 1112C1034 1128 1018 1132 1002 1128C980 1114 962 1146 934 1146C900 1144 884 1120 888 1080C892 1030 912 990 908 912Z"/>
    <path fill="${SKIN.light}" d="M940 900C962 904 966 970 978 1020C988 1046 1002 1064 1000 1088C996 1114 966 1126 940 1126C908 1126 884 1112 882 1086C882 1062 902 1046 912 1018C924 976 920 904 940 900Z"/>
    ${soft(`light-${id}`, 950, 1070, 38, 34, 0, 0.95)}${soft(`light-${id}`, 947, 962, 13, 48, -3, 0.8)}
    <path fill="none" stroke="${SKIN.shade}" stroke-width="7" stroke-linecap="round" d="M1024 1062C1044 1080 1052 1108 1038 1130"/>
    <path fill="${SKIN.dark}" d="M858 1134C866 1118 890 1118 904 1139C890 1148 872 1147 858 1134ZM1010 1133C1002 1117 980 1118 967 1138C980 1148 996 1146 1010 1133Z"/>
  </g>
  ${soft(`dim-${id}`, 932, 1344, 74, 14, 0, 0.55)}
  <g data-p="moustache">
    ${soft(`beard-${id}`, 856, 1204, 76, 23, -25, 0.5)}
    ${soft(`beard-${id}`, 809, 1239, 47, 17, -48, 0.56)}
    ${soft(`beard-${id}`, 1010, 1204, 76, 23, 25, 0.47)}
    ${soft(`beard-${id}`, 1057, 1239, 47, 17, 48, 0.53)}
    ${soft(`beard-${id}`, 933, 1188, 58, 19, 0, 0.2)}
    <g opacity=".5">${hairs(C.beard, 1.7, [...HAIRS.moustache, ...HAIRS.moustache.map(mirror)])}</g>
  </g>
  <g data-p="mouth" transform="translate(${MOUTH.join(' ')})">
    <path data-p="mouthIn" fill="${C.mouth}" d=""/>
    <path data-p="teeth" fill="${C.teeth}" d=""/>
    <path data-p="lipTop" fill="${C.lipTop}" d="${m.lipTop}"/>
    <path data-p="lipLow" fill="${C.lipLow}" d="${m.lipLow}"/>
    <path data-p="lipGlow" fill="${C.lipGlow}" opacity=".7" d="M-47 30C-13 21 47 21 79 30C57 45 -25 45 -47 30Z"/>
    <path data-p="lipLine" fill="none" stroke="${C.lipLine}" stroke-width="6" stroke-linecap="round" d="${m.lipLine}"/>
  </g>`;
};

const glasses = (id: string) => `
  <clipPath id="lens-${id}"><path d="${lenses}"/></clipPath>
  <g clip-path="url(#lens-${id})">
    <path fill="#fff" opacity=".05" d="M540 800H1340V1100H540Z"/>
    <path fill="${C.reflection}" opacity=".45" d="M1180 820C1196 852 1236 868 1310 866V820Z"/>
  </g>
  <path fill="${C.frame}" fill-rule="evenodd" d="${frame}${lenses}"/>
  <path fill="none" stroke="${C.frameLight}" stroke-width="4" stroke-linecap="round" d="M546 840C620 830 700 826 756 834C800 840 830 851 862 861M1010 859C1050 843 1090 830 1130 826C1190 820 1260 826 1322 836"/>
  <path fill="none" stroke="${C.frameGlint}" stroke-width="4" stroke-linecap="round" opacity=".6" d="M590 994C604 1034 624 1056 660 1063C700 1068 740 1068 776 1062M1034 1020C1050 1044 1070 1056 1098 1061C1144 1066 1190 1064 1222 1050"/>`;

const toUnits = `matrix(${FACE.scale} 0 0 ${FACE.scale} ${FACE.x} ${FACE.y})`;

/** The head in the units of rig.ts. `id` keeps clip paths unique on a page. */
export const head = (id: string) => `
  <g data-p="head"><g transform="${toUnits}">
    <g data-p="hairBack">${hairBack}</g>
    <g data-p="ears">${ears}</g>
    ${face(id)}
    <g clip-path="url(#face-${id})"><path data-p="shade" fill="${SKIN.deep}" opacity=".4" fill-rule="evenodd" d="${frame}${lenses}"/></g>
    <g data-p="features">${features(id)}</g>
    <g data-p="hairFront">${hairFront}</g>
    <g data-p="glasses">${glasses(id)}</g>
  </g></g>`;

// ------------------------------------------------------------- shoulders

/** Neck, collar, tie and jacket in the proportions of the photo. */
const shoulders = `
  <g data-p="shoulders" transform="${toUnits}">
    <path class="rim" fill="${SUIT.base}" d="M640 1370C560 1450 420 1500 220 1588C100 1630 20 1660 -40 1750C-90 1850 -110 2050 -120 2300H1910C1900 2050 1880 1860 1840 1760C1780 1670 1700 1640 1544 1588C1400 1520 1270 1460 1200 1370Z"/>
    <path fill="${SUIT.dark}" d="M640 1370C560 1450 420 1500 220 1588C100 1630 20 1660 -40 1750C-90 1850 -110 2050 -120 2300H96C96 2100 70 1920 20 1800C160 1700 420 1600 600 1560Z" opacity=".7"/>
    <path fill="none" stroke="${SUIT.dark}" stroke-width="9" stroke-linecap="round" d="M1772 2300C1770 2140 1756 1980 1716 1850"/>
    <path fill="${SHIRT.base}" d="M650 1430L700 2300H1140L1190 1430L1040 1660H890Z"/>
    <path fill="${SHIRT.shade}" d="M650 1500L700 2300H830L860 1720Z" opacity=".75"/>
    <path fill="${SKIN.deep}" d="M654 1300C660 1400 700 1500 900 1668H1036C1140 1560 1176 1440 1184 1300Z"/>
    <path fill="${SKIN.shade}" d="M1108 1430C1144 1400 1172 1366 1190 1326C1180 1450 1130 1560 1036 1668H1000C1066 1590 1096 1510 1108 1430Z"/>
    <path fill="${SKIN.dark}" opacity=".55" d="M664 1330C676 1410 720 1494 806 1578C860 1586 960 1580 1030 1546C1080 1520 1118 1470 1140 1400L1040 1460C920 1520 760 1450 664 1330Z"/>
    <path fill="${SHIRT.shade}" d="M880 1664C908 1652 942 1652 970 1664V1700H870Z"/>
    <path fill="${SHIRT.shade}" opacity=".6" d="M1172 1806L1120 1800L980 1690L1046 1740L1016 1792C1070 1796 1120 1826 1166 1870Z"/>
    <path fill="${TIE.base}" d="M812 1718L850 1686H972L1048 1732L968 1873C980 1950 1000 2050 1012 2110L1040 2300H756L806 2100C826 2010 850 1930 868 1873Z"/>
    <path fill="${TIE.dark}" d="M812 1718L868 1873C850 1930 826 2010 806 2100L756 2300H836C846 2150 862 2000 886 1873L852 1684ZM868 1873H968L971 1892H862Z"/>
    <path fill="${TIE.light}" d="M968 1696L1040 1732L974 1856H948Z"/>
    <path fill="${SHIRT.base}" d="M664 1296C634 1346 616 1400 618 1450C620 1560 636 1690 664 1794C668 1807 680 1809 690 1800C740 1752 830 1690 898 1660C800 1590 706 1470 676 1330ZM1176 1296C1206 1350 1216 1440 1212 1540C1206 1640 1186 1730 1164 1800C1160 1814 1148 1816 1138 1806C1090 1762 1010 1704 952 1664C1060 1570 1150 1460 1176 1330Z"/>
    <path fill="${SHIRT.shade}" d="M664 1296C634 1346 616 1400 618 1450C620 1560 636 1690 664 1794C668 1807 680 1809 690 1800L726 1768C690 1640 652 1480 662 1320Z"/>
    <path fill="none" stroke="${SHIRT.line}" stroke-width="5" stroke-linecap="round" d="M690 1800C740 1752 830 1690 898 1660M1138 1806C1090 1762 1010 1704 952 1664"/>
    <path fill="${SUIT.light}" d="M622 1386C560 1450 480 1500 410 1632L468 1690L362 1752C470 1960 600 2140 700 2300H716C690 2080 620 1660 622 1386ZM1212 1386C1270 1450 1350 1510 1424 1676L1362 1712L1470 1792C1360 1980 1240 2150 1146 2300H1122C1160 2060 1220 1660 1212 1386Z"/>
    <path fill="none" stroke="${SUIT.dark}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" d="M410 1632L468 1690L362 1752C470 1960 600 2140 700 2300M1424 1676L1362 1712L1470 1792C1360 1980 1240 2150 1146 2300"/>
  </g>`;

const tidy = (svg: string) => svg.replace(/\s*\n\s*/g, '');

/** A part of the bust, given in photo pixels: left, top, width and height. A box that is
    too low cuts off the bottom, never the hair. */
type Crop = [number, number, number, number];

export function bust(id: string, crop: Crop, className = 'rig'): string {
  const n = (v: number) => Math.round(v * 100) / 100;
  const [x, y, w, h] = crop;
  const box = [n(x * FACE.scale + FACE.x), n(y * FACE.scale + FACE.y), n(w * FACE.scale), n(h * FACE.scale)];
  return tidy(`<svg class="${className}" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
  <g data-p="body"><g data-p="upper">${shoulders}${head(id)}</g></g>
</svg>`);
}

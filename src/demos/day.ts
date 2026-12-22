// The sums behind the small Atmoxis, shared by the page and its script.

import { high, low, sunrise, sunset, temperature, weather } from '../data/atmoxis.ts';

/** The arc of the sun, in the units of the drawing. From sun-arc.tsx. */
export const arc = { width: 280, height: 96, rx: 124, ry: 74, cx: 140, base: 86 };
export const arcPath = `M${arc.cx - arc.rx} ${arc.base}A${arc.rx} ${arc.ry} 0 0 1 ${arc.cx + arc.rx} ${arc.base}`;

export const clock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(Math.round(min) % 60).padStart(2, '0')}`;
const duration = (min: number) => (min < 60 ? `${min}m` : `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`);

export function at(min: number) {
  const hour = Math.min(23, Math.floor(min / 60));
  const exact = temperature[hour]! + (temperature[hour + 1]! - temperature[hour]!) * (min / 60 - hour);
  const degrees = Math.round(exact);
  const { sky, says } = weather.findLast((w) => w.from <= min)!;
  const day = min >= sunrise && min <= sunset;
  /** How far along the arc, from 0 to 1. */
  const way = Math.min(1, Math.max(0, (min - sunrise) / (sunset - sunrise)));
  const feels = sky === 'rain' ? degrees - 2 : degrees >= 24 ? degrees + 1 : degrees;
  return {
    degrees,
    sky,
    day,
    way,
    x: arc.cx - arc.rx * Math.cos(Math.PI * way),
    y: arc.base - arc.ry * Math.sin(Math.PI * way),
    sentence: `${says}. Feels like ${feels}°, with a high of ${high}° and a low of ${low}° today.`,
    caption: day ? `${duration(sunset - min)} of daylight left` : min < sunrise ? `Sunrise in ${duration(sunrise - min)}` : 'The sun has set',
    pressure: Math.round(1015 + 3 * Math.cos((min / 1440) * Math.PI * 2) - (sky === 'rain' ? 2 : 0)),
  };
}

/** Closed, smooth contours like those of a pressure chart. From isobars.tsx. */
export function contours(): string[] {
  return Array.from({ length: 6 }, (_, ring) => {
    const base = 34 + ring * 30;
    const p = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      const r = base * (1 + 0.1 * Math.sin(3 * a + ring * 0.9) + 0.05 * Math.cos(5 * a - ring * 0.6));
      return [270 + Math.cos(a) * r * 1.35, 120 + Math.sin(a) * r] as const;
    });
    const n = p.length;
    const f = (v: number) => v.toFixed(1);
    return (
      p.reduce((d, p1, i) => {
        const [p0, p2, p3] = [p[(i + n - 1) % n]!, p[(i + 1) % n]!, p[(i + 2) % n]!];
        const a = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6] as const;
        const b = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6] as const;
        return `${d}C${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])} ${f(p2[0])} ${f(p2[1])}`;
      }, `M${f(p[0]![0])} ${f(p[0]![1])}`) + 'Z'
    );
  });
}

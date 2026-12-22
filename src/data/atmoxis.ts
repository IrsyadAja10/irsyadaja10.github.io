// The small copy of Atmoxis on the page: one invented June day in Paris. The sun
// times are right for the longest day of the year. The names of the weather are
// those of weather-codes.ts in its repository.

export const place = { name: 'Paris', region: 'Île-de-France, France', day: 'A sample day in June' };

/** Minutes since midnight. */
export const sunrise = 5 * 60 + 46;
export const sunset = 21 * 60 + 57;
/** Where the sun rests when you arrive. */
export const now = 13 * 60 + 20;

/** Degrees Celsius for every hour from 0 to 24. */
export const temperature = [17, 16, 15, 15, 14, 14, 14, 15, 17, 19, 21, 23, 24, 25, 26, 26, 23, 22, 22, 22, 21, 20, 19, 18, 17];
export const high = Math.max(...temperature);
export const low = Math.min(...temperature);

export type Sky = 'clear' | 'partly' | 'overcast' | 'rain';

/** What the sky does, and from when. */
export const weather: { from: number; sky: Sky; says: string }[] = [
  { from: 0, sky: 'clear', says: 'Clear sky' },
  { from: 9 * 60 + 30, sky: 'partly', says: 'Partly cloudy' },
  { from: 14 * 60 + 40, sky: 'overcast', says: 'Overcast' },
  { from: 15 * 60 + 40, sky: 'rain', says: 'Slight rain showers' },
  { from: 17 * 60 + 50, sky: 'partly', says: 'Partly cloudy' },
  { from: 20 * 60 + 20, sky: 'clear', says: 'Clear sky' },
];

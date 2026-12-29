/**
  Linear Interpolation
 */
export const lerp = (start: number, end: number, amt: number): number => {
  return (1 - amt) * start + amt * end;
};

/**
  Clamps value between min and max
 */
export const clamp = (val: number, min: number, max: number): number => {
  return Math.min(Math.max(val, min), max);
};

/**
  Maps a number from one range to another
 */
export const mapRange = (
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
};

/**
  Generates a pseudo-random seed number
 */
export const randomSeed = (): number => {
  return Math.floor(Math.random() * 1000000);
};

/**
  Simple 2D Noise helper for smooth particle movement
 */
export const simpleNoise2D = (x: number, y: number, time: number): number => {
  return Math.sin(x * 0.05 + time) * Math.cos(y * 0.05 + time * 0.8);
};

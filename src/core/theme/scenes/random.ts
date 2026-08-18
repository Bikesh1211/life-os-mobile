/**
 * Deterministic randomness.
 *
 * Every scene is generated rather than hand-placed — thirty books on a shelf,
 * nine ridge lines, forty stars — and a generated layout that reshuffles itself
 * on every render is a background that shimmers when you scroll. A seeded PRNG
 * fixes the country: the same shelf, drawn the same way, every time.
 *
 * mulberry32: thirty-two bits of state, four operations, good enough
 * distribution for scattering dust.
 */
export function mulberry32(seed: number): () => number {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The coordinate space every scene is drawn in. */
export const VIEW_W = 1000;
export const VIEW_H = 600;

/** `Array.from` with a seeded generator, which is most of what scenes need. */
export function scatter<T>(
  seed: number,
  count: number,
  make: (rand: () => number, i: number) => T,
): T[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => make(rand, i));
}

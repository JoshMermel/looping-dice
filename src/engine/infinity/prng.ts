export type Rng = () => number;

/**
 * Deterministic 32-bit PRNG (Mulberry32) seeded from any string.
 * Used so Infinity levels can be reproduced identically from a URL seed.
 */
export function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed: string): Rng {
  let state = hashSeed(seed) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a short, URL-friendly random seed (8 base-36 characters, ~41 bits).
 */
export function generateSeed(): string {
  const bytes = new Uint32Array(2);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 0xffffffff);
    bytes[1] = Math.floor(Math.random() * 0xffffffff);
  }
  const combined =
    ((bytes[0] & 0x1fffff) * 0x100000000 + bytes[1]) % Math.pow(36, 8);
  return combined.toString(36).padStart(8, '0');
}

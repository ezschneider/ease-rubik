import type { Move } from './cube';

/** mulberry32: small, fast, seedable PRNG. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(seed: number | string): number {
  if (typeof seed === 'number') return seed | 0;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return h | 0;
}

const FACE_LETTERS = ['U', 'D', 'L', 'R', 'F', 'B'] as const;
const AXIS: Record<string, number> = { U: 0, D: 0, L: 1, R: 1, F: 2, B: 2 };
const SUFFIXES = ['', "'", '2'] as const;

/**
 * Reproducible random-move scramble: same seed -> same moves.
 * Non-redundant: never the same face twice in a row, and never a third move on the
 * same axis directly after two moves on that axis (e.g. U D U).
 */
export function seededScramble(seed: number | string, length = 22): Move[] {
  const rand = mulberry32(hashSeed(seed));
  const moves: Move[] = [];
  while (moves.length < length) {
    const face = FACE_LETTERS[Math.floor(rand() * 6)];
    const prev = moves[moves.length - 1]?.[0];
    const prev2 = moves[moves.length - 2]?.[0];
    if (face === prev) continue;
    if (prev !== undefined && prev2 !== undefined && AXIS[prev] === AXIS[prev2] && AXIS[face] === AXIS[prev]) continue;
    moves.push(face + SUFFIXES[Math.floor(rand() * 3)]);
  }
  return moves;
}

import { describe, expect, it } from 'vitest';
import { cube3x3x3 } from 'cubing/puzzles';
import type { KPattern } from 'cubing/kpuzzle';
import {
  applyMoves,
  createSolved,
  FACES,
  getFaceColors,
  invertMoves,
  isSolved,
  MOVES,
  seededScramble,
  type CubeState,
} from './index';
import { CO, CP, EO, EP } from './cube';

const kpuzzle = await cube3x3x3.kpuzzle();

function cubingState(alg: string): KPattern {
  return kpuzzle.defaultPattern().applyAlg(alg);
}

function matchesCubing(state: CubeState, pattern: KPattern): boolean {
  const data = pattern.patternData;
  return (
    [...Array(12).keys()].every(
      (i) => state[EP + i] === data.EDGES.pieces[i] && state[EO + i] === data.EDGES.orientation[i],
    ) &&
    [...Array(8).keys()].every(
      (i) => state[CP + i] === data.CORNERS.pieces[i] && state[CO + i] === data.CORNERS.orientation[i],
    )
  );
}

describe('wrapper basics', () => {
  it('starts solved with the documented colours', () => {
    const solved = createSolved();
    expect(isSolved(solved)).toBe(true);
    const colors = getFaceColors(solved);
    const expected = { U: 'yellow', D: 'white', F: 'green', B: 'blue', R: 'orange', L: 'red' };
    for (const f of FACES) expect(colors[f]).toEqual(Array(9).fill(expected[f]));
  });

  it.each(MOVES)('move %s followed by its inverse is identity', (m) => {
    expect(isSolved(applyMoves(applyMoves(createSolved(), [m]), invertMoves([m])))).toBe(true);
  });

  it.each(['U', 'D', 'L', 'R', 'F', 'B'])('four %s turns are identity, one is not', (f) => {
    expect(isSolved(applyMoves(createSolved(), [f, f, f, f]))).toBe(true);
    expect(isSolved(applyMoves(createSolved(), [f]))).toBe(false);
  });

  it('accepts a string of moves and does not mutate its input', () => {
    const solved = createSolved();
    const next = applyMoves(solved, "R U R' U'");
    expect(isSolved(solved)).toBe(true);
    expect(isSolved(next)).toBe(false);
    expect(isSolved(applyMoves(solved, "R U R' U' U R U' R'"))).toBe(true);
    expect(() => applyMoves(solved, 'X')).toThrow();
  });

  it('a seeded scramble is reproducible and non-redundant', () => {
    expect(seededScramble(42)).toEqual(seededScramble(42));
    expect(seededScramble('abc')).toEqual(seededScramble('abc'));
    expect(seededScramble(1)).not.toEqual(seededScramble(2));
    const s = seededScramble(7, 25);
    expect(s).toHaveLength(25);
    s.slice(1).forEach((m, i) => expect(m[0]).not.toBe(s[i][0]));
  });
});

describe('agreement with cubing.js', () => {
  it.each(MOVES)('move table of %s matches cubing KPuzzle', (m) => {
    expect(matchesCubing(applyMoves(createSolved(), [m]), cubingState(m))).toBe(true);
  });

  it('matches cubing on seeded scrambles', () => {
    for (let seed = 0; seed < 30; seed++) {
      const moves = seededScramble(seed, 30);
      expect(matchesCubing(applyMoves(createSolved(), moves), cubingState(moves.join(' ')))).toBe(true);
    }
  });

  it('R changes the expected stickers (cubing-verified state)', () => {
    const state = applyMoves(createSolved(), ['R']);
    expect(matchesCubing(state, cubingState('R'))).toBe(true);
    const c = getFaceColors(state);
    const col = (face: 'U' | 'F' | 'D' | 'B' | 'R' | 'L', cols: number[]) => cols.map((i) => c[face][i]);
    // Front column of the R layer goes up: green on U, white (from D) on F, blue on D, yellow on B.
    expect(col('U', [2, 5, 8])).toEqual(['green', 'green', 'green']);
    expect(col('F', [2, 5, 8])).toEqual(['white', 'white', 'white']);
    expect(col('D', [2, 5, 8])).toEqual(['blue', 'blue', 'blue']);
    expect(col('B', [0, 3, 6])).toEqual(['yellow', 'yellow', 'yellow']);
    expect(c.R).toEqual(Array(9).fill('orange'));
    // Untouched columns.
    expect(col('U', [0, 1, 3, 4, 6, 7])).toEqual(Array(6).fill('yellow'));
    expect(col('F', [0, 1, 3, 4, 6, 7])).toEqual(Array(6).fill('green'));
    expect(c.L).toEqual(Array(9).fill('red'));
  });

  it('every sticker colour count stays 9 after a scramble', () => {
    const c = getFaceColors(applyMoves(createSolved(), seededScramble(99)));
    const counts = new Map<string, number>();
    for (const f of FACES) for (const x of c[f]) counts.set(x, (counts.get(x) ?? 0) + 1);
    expect([...counts.values()]).toEqual(Array(6).fill(9));
    // Centres never move.
    expect(c.U[4]).toBe('yellow');
    expect(c.F[4]).toBe('green');
  });
});

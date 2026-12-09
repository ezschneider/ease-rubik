import { describe, expect, it } from 'vitest';
import { applyMoves, createSolved, seededScramble } from '../index';
import { simplifyMoves } from './simplify';

describe('simplifyMoves', () => {
  it.each([
    [['R', "R'"], []],
    [['R', 'R'], ['R2']],
    [['R2', 'R'], ["R'"]],
    [["R'", "R'"], ['R2']],
    [['R2', 'R2'], []],
    [['R', 'U', 'U', "R'"], ['R', 'U2', "R'"]],
    [['R', 'U', "U'", "R'"], []],
    [['U', 'D', "U'"], ['D']],
    [['F', 'B', 'F', 'B2'], ['F2', "B'"]],
    [['R', 'U', "R'"], ['R', 'U', "R'"]],
  ])('%j -> %j', (input, output) => {
    expect(simplifyMoves(input)).toEqual(output);
  });

  it('never changes the resulting cube state', () => {
    for (let seed = 0; seed < 50; seed++) {
      const moves = seededScramble(seed, 40);
      // Duplicate and inverse-pad to force plenty of cancellations.
      const padded = [...moves, ...moves.slice(0, 5), ...moves.slice(0, 5).map((m) => m + (m.length === 1 ? "'" : ''))];
      expect(applyMoves(createSolved(), simplifyMoves(padded))).toEqual(applyMoves(createSolved(), padded));
    }
  });
});

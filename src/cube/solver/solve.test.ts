import { describe, expect, it } from 'vitest';
import { applyMoves, createSolved, isSolved, MOVES, seededScramble, type CubeState } from '../index';
import {
  isDaisy,
  isFirstTwoLayers,
  isWhiteCross,
  isWhiteLayer,
  isYellowCornersPositioned,
  isYellowCross,
  isYellowEdges,
} from './invariants';
import { solveByStages, STAGE_IDS } from './solve';

const INVARIANTS: Record<string, (s: CubeState) => boolean> = {
  daisy: isDaisy,
  'white-cross': isWhiteCross,
  'white-corners': isWhiteLayer,
  'second-layer': isFirstTwoLayers,
  'yellow-cross': isYellowCross,
  'yellow-edges': isYellowEdges,
  'yellow-corners-position': isYellowCornersPositioned,
  'yellow-corners-orient': isSolved,
};

const SCRAMBLES = 600;

describe('solveByStages', () => {
  it('returns eight stages in order with valid moves, for an already solved cube', () => {
    const stages = solveByStages(createSolved());
    expect(stages.map((s) => s.id)).toEqual([...STAGE_IDS]);
    expect(stages[0].moves.length).toBeGreaterThan(0); // a solved cube still has no daisy
    expect(isSolved(stages.reduce((s, x) => applyMoves(s, x.moves), createSolved()))).toBe(true);
  });

  it(`satisfies every stage invariant on ${SCRAMBLES} seeded scrambles`, () => {
    const valid = new Set(MOVES);
    const totals = new Map<string, number>();
    for (let seed = 0; seed < SCRAMBLES; seed++) {
      const start = applyMoves(createSolved(), seededScramble(`solve-${seed}`, 20 + (seed % 6)));
      let state = start;
      const stages = solveByStages(start);
      expect(stages.map((s) => s.id)).toEqual([...STAGE_IDS]);
      for (const stage of stages) {
        for (const m of stage.moves) expect(valid.has(m)).toBe(true);
        state = applyMoves(state, stage.moves);
        if (!INVARIANTS[stage.id](state)) {
          throw new Error(`seed ${seed}: invariant of stage ${stage.id} failed`);
        }
        totals.set(stage.id, (totals.get(stage.id) ?? 0) + stage.moves.length);
      }
      expect(isSolved(state)).toBe(true);
    }
    console.log(
      'average moves per stage:',
      Object.fromEntries([...totals].map(([k, v]) => [k, +(v / SCRAMBLES).toFixed(1)])),
    );
  });

  it('keeps simplified moves free of adjacent same-face moves within a stage', () => {
    for (let seed = 0; seed < 20; seed++) {
      const stages = solveByStages(applyMoves(createSolved(), seededScramble(seed)));
      for (const { moves } of stages) moves.slice(1).forEach((m, i) => expect(m[0]).not.toBe(moves[i][0]));
    }
  });
});

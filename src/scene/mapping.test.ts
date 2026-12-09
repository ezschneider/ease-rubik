import { describe, expect, it } from 'vitest';
import { applyMoves, createSolved, getFaceColors, invertMove, seededScramble, FACES, type CubeColor, type Move } from '../cube';
import {
  CUBIE_POSITIONS,
  FACE_NORMALS,
  exposedFaces,
  faceOfNormal,
  inLayer,
  placeStickers,
  rotateGrid,
  stickerSlot,
  turnSpec,
  type Vec3,
} from './mapping';
import { nextStep } from './playback';

const SCRAMBLES: Move[][] = [
  [],
  ['R'],
  ["U'", 'F2', 'L', "B'", 'D2', 'R'],
  seededScramble('scene-a', 25),
  seededScramble('scene-b', 30),
  seededScramble(7, 20),
];

describe('sticker mapping', () => {
  it('has 27 cubies and 54 distinct sticker slots', () => {
    expect(CUBIE_POSITIONS).toHaveLength(27);
    const slots = placeStickers(getFaceColors(createSolved())).map((s) => s.slot);
    expect(new Set(slots).size).toBe(54);
    expect(Math.min(...slots)).toBe(0);
    expect(Math.max(...slots)).toBe(53);
  });

  it('puts index 0 of every face in the documented net corner', () => {
    const corner = (face: (typeof FACES)[number], pos: Vec3) => expect(stickerSlot(pos, face) % 9).toBe(0);
    corner('U', [-1, 1, -1]); // back-left
    corner('F', [-1, 1, 1]); // top-left
    corner('R', [1, 1, 1]); // top, F side on the left
    corner('B', [1, 1, -1]); // top, R side on the left
    corner('L', [-1, 1, -1]); // top, B side on the left
    corner('D', [-1, -1, 1]); // front-left
  });

  it('renders per-sticker colors equal to getFaceColors for several scrambles', () => {
    for (const scramble of SCRAMBLES) {
      const state = applyMoves(createSolved(), scramble);
      const expected = getFaceColors(state);
      const placed = placeStickers(expected);
      expect(placed).toHaveLength(54);
      for (const s of placed) {
        expect(s.color).toBe(expected[s.face][s.slot % 9]);
        expect(FACES[Math.floor(s.slot / 9)]).toBe(s.face);
      }
    }
  });

  it('turn geometry matches the engine: rotating placed stickers reproduces the next state', () => {
    // Independent check of axis, direction and mapping: rotate every sticker of the layer
    // geometrically and compare with the engine's state after the same move.
    for (const scramble of SCRAMBLES) {
      const state = applyMoves(createSolved(), scramble);
      for (const move of ['R', "R'", 'R2', 'U', "U'", 'U2', 'F', "F'", 'F2', 'L', "L'", 'D', 'D2', 'B', "B'", 'B2']) {
        const spec = turnSpec(move);
        const before = placeStickers(getFaceColors(state));
        const after = getFaceColors(applyMoves(state, [move]));
        for (const s of before) {
          if (!inLayer(s.pos, spec)) {
            expect(after[s.face][s.slot % 9]).toBe(s.color);
            continue;
          }
          const pos = rotateGrid(s.pos, spec.axis, spec.quarterTurns);
          const face = faceOfNormal(rotateGrid(FACE_NORMALS[s.face], spec.axis, spec.quarterTurns));
          const moved: CubeColor = after[face][stickerSlot(pos, face) % 9];
          expect(moved).toBe(s.color);
        }
      }
    }
  });

  it('turn specs: clockwise seen from outside, half turn is a single turn', () => {
    expect(turnSpec('R')).toMatchObject({ axis: 0, layer: 1, quarterTurns: -1, half: false, clockwise: true });
    expect(turnSpec("R'")).toMatchObject({ quarterTurns: 1, clockwise: false });
    expect(turnSpec('L')).toMatchObject({ axis: 0, layer: -1, quarterTurns: 1 });
    expect(turnSpec('U')).toMatchObject({ axis: 1, layer: 1, quarterTurns: -1 });
    expect(turnSpec('D')).toMatchObject({ axis: 1, layer: -1, quarterTurns: 1 });
    expect(turnSpec('F')).toMatchObject({ axis: 2, layer: 1, quarterTurns: -1 });
    expect(turnSpec('B')).toMatchObject({ axis: 2, layer: -1, quarterTurns: 1 });
    expect(turnSpec('F2')).toMatchObject({ half: true, angle: -Math.PI });
    expect(CUBIE_POSITIONS.filter((p) => inLayer(p, turnSpec('R')))).toHaveLength(9);
    expect(exposedFaces([0, 0, 0])).toHaveLength(0);
    expect(exposedFaces([1, 1, 1])).toHaveLength(3);
  });
});

describe('nextStep', () => {
  const moves = ['R', "U'", 'F2'];
  it('goes forward with moves[i] and backward with the inverse of moves[i-1]', () => {
    expect(nextStep(0, 2, moves)).toEqual({ move: 'R', direction: 1, nextPosition: 1 });
    expect(nextStep(2, 0, moves)).toEqual({ move: invertMove("U'"), direction: -1, nextPosition: 1 });
    expect(nextStep(3, 3, moves)).toBeNull();
    expect(nextStep(0, 9, moves)?.nextPosition).toBe(1);
  });
});

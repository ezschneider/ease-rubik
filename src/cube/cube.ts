/**
 * Cube engine: a small, synchronous 3x3x3 model (cubie permutation + orientation)
 * whose move tables are derived from 3D geometry and verified against cubing.js
 * (see cube.test.ts: every move table is compared with cubing's KPuzzle).
 *
 * Fixed whole-cube orientation (it never changes; there are no slice or rotation moves):
 *   U = yellow, D = white, F = green, B = blue, R = orange, L = red.
 *
 * Sticker layout of `getFaceColors(state)[face]` (9 entries, row-major, looking at the
 * face from OUTSIDE the cube, standard unfolded net):
 *
 *            U                 index = row * 3 + col
 *          0 1 2               row 0 is the top row of the net:
 *          3 4 5                 U: back edge on top, left = L side, right = R side
 *          6 7 8                 F: U edge on top,    left = L side, right = R side
 *      L   F   R   B             R: U edge on top,    left = F side, right = B side
 *      ...                       B: U edge on top,    left = R side, right = L side
 *            D                   L: U edge on top,    left = B side, right = F side
 *                                D: front edge on top, left = L side, right = R side
 *
 * Internal state layout (one Uint8Array of 40 cells, same convention as cubing's KPattern):
 *   [0..11]  edge slot -> piece id          [12..23] edge slot -> orientation (0/1)
 *   [24..31] corner slot -> piece id        [32..39] corner slot -> orientation (0..2)
 * Edge slots/pieces: UF UR UB UL DF DR DB DL FR FL BR BL.
 * Corner slots/pieces: UFR UBR UBL UFL DFR DFL DBL DBR.
 */

export type Face = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';
export type CubeColor = 'white' | 'yellow' | 'red' | 'orange' | 'blue' | 'green';
/** Immutable cube state. Never mutate; use applyMoves. */
export type CubeState = Readonly<Uint8Array>;
/** A move token such as "R", "U'" or "F2". */
export type Move = string;

export const FACES: readonly Face[] = ['U', 'R', 'F', 'D', 'L', 'B'];
export const SOLVED_FACE_COLORS: Readonly<Record<Face, CubeColor>> = {
  U: 'yellow',
  D: 'white',
  F: 'green',
  B: 'blue',
  R: 'orange',
  L: 'red',
};
export const MOVES: readonly Move[] = FACES.flatMap((f) => [f, `${f}'`, `${f}2`]);

export const EDGE_NAMES = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL'] as const;
export const CORNER_NAMES = ['UFR', 'UBR', 'UBL', 'UFL', 'DFR', 'DFL', 'DBL', 'DBR'] as const;
/** Sticker order of each corner slot (clockwise seen from outside, first = U/D sticker). */
const CORNER_STICKERS = ['URF', 'UBR', 'ULB', 'UFL', 'DFR', 'DLF', 'DBL', 'DRB'] as const;

export const EP = 0;
export const EO = 12;
export const CP = 24;
export const CO = 32;
const STATE_SIZE = 40;

type Vec = readonly [number, number, number];
const NORMAL: Record<Face, Vec> = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  R: [1, 0, 0],
  L: [-1, 0, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
};

/** Facelet index (face*9 + row*3 + col) of the sticker at `pos` pointing along `face`. */
function faceletAt(pos: Vec, face: Face): number {
  const [x, y, z] = pos;
  let row: number;
  let col: number;
  switch (face) {
    case 'U': row = z + 1; col = x + 1; break;
    case 'F': row = 1 - y; col = x + 1; break;
    case 'R': row = 1 - y; col = 1 - z; break;
    case 'B': row = 1 - y; col = 1 - x; break;
    case 'L': row = 1 - y; col = z + 1; break;
    case 'D': row = 1 - z; col = x + 1; break;
  }
  return FACES.indexOf(face) * 9 + row * 3 + col;
}

function positionOf(letters: string): Vec {
  const p = [0, 0, 0];
  for (const ch of letters) {
    const n = NORMAL[ch as Face];
    p[0] += n[0];
    p[1] += n[1];
    p[2] += n[2];
  }
  return p as unknown as Vec;
}

/** Facelet indices of every sticker of a slot, in the slot's sticker order. */
function slotFacelets(letters: string): number[] {
  const pos = positionOf(letters);
  return [...letters].map((ch) => faceletAt(pos, ch as Face));
}

const EDGE_STK = EDGE_NAMES.map(slotFacelets);
const CORNER_STK = CORNER_STICKERS.map(slotFacelets);

/** Facelet permutation of a clockwise quarter turn of `face` (new[i] = old[perm[i]]). */
function faceletPermutation(face: Face): number[] {
  const a = NORMAL[face];
  const perm = Array.from({ length: 54 }, (_, i) => i);
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const pos: Vec = [x, y, z];
        if (pos[0] * a[0] + pos[1] * a[1] + pos[2] * a[2] !== 1) continue;
        for (const nf of FACES) {
          const n = NORMAL[nf];
          if (pos[0] * n[0] + pos[1] * n[1] + pos[2] * n[2] !== 1) continue;
          perm[faceletAt(rotate(pos, a), nf2(rotate(n, a)))] = faceletAt(pos, nf);
        }
      }
    }
  }
  return perm;
}

/** Rotate v by -90 degrees about the unit axis a (a clockwise turn seen from outside). */
function rotate(v: Vec, a: Vec): Vec {
  const cross: Vec = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
  const dot = a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  return [-cross[0] + a[0] * dot, -cross[1] + a[1] * dot, -cross[2] + a[2] * dot];
}

function nf2(n: Vec): Face {
  return FACES.find((f) => NORMAL[f][0] === n[0] && NORMAL[f][1] === n[1] && NORMAL[f][2] === n[2])!;
}

interface MoveTable {
  /** For each of the 20 pieces slots: source slot (edges 0..11, corners 0..7). */
  readonly perm: Uint8Array;
  readonly delta: Uint8Array;
}

function deriveTable(facePerm: readonly number[]): MoveTable {
  const perm = new Uint8Array(20);
  const delta = new Uint8Array(20);
  const fill = (stk: number[][], offset: number, n: number) => {
    stk.forEach((slotStickers, s) => {
      const src = facePerm[slotStickers[0]];
      const from = stk.findIndex((st) => st.includes(src));
      const j = stk[from].indexOf(src);
      perm[offset + s] = from;
      delta[offset + s] = (n - j) % n;
    });
  };
  fill(EDGE_STK, 0, 2);
  fill(CORNER_STK, 12, 3);
  return { perm, delta };
}

function compose(a: readonly number[], b: readonly number[]): number[] {
  // new[i] = old[b[a[i]]]... applying a then b: result[i] = a[b[i]]
  return b.map((_, i) => a[b[i]]);
}

const TABLES: MoveTable[] = FACES.flatMap((face) => {
  const q = faceletPermutation(face);
  const q2 = compose(q, q);
  const q3 = compose(q2, q);
  // Counter-clockwise = three clockwise turns; order of MOVES is [f, f', f2].
  return [deriveTable(q), deriveTable(q3), deriveTable(q2)];
});

const MOVE_INDEX: ReadonlyMap<string, number> = new Map(MOVES.map((m, i) => [m, i]));

export function moveIndex(move: Move): number {
  const normalized = move === "U2'" ? 'U2' : move.replace(/2'$/, '2');
  const idx = MOVE_INDEX.get(normalized);
  if (idx === undefined) throw new Error(`Unknown move: ${move}`);
  return idx;
}

export function applyMoveIndexInto(src: CubeState, dst: Uint8Array, moveIdx: number): void {
  const { perm, delta } = TABLES[moveIdx];
  for (let s = 0; s < 12; s++) {
    const from = perm[s];
    dst[EP + s] = src[EP + from];
    dst[EO + s] = (src[EO + from] + delta[s]) % 2;
  }
  for (let s = 0; s < 8; s++) {
    const from = perm[12 + s];
    dst[CP + s] = src[CP + from];
    dst[CO + s] = (src[CO + from] + delta[12 + s]) % 3;
  }
}

export function applyMoveIndex(state: CubeState, moveIdx: number): CubeState {
  const next = new Uint8Array(STATE_SIZE);
  applyMoveIndexInto(state, next, moveIdx);
  return next;
}

export function createSolved(): CubeState {
  const s = new Uint8Array(STATE_SIZE);
  for (let i = 0; i < 12; i++) s[EP + i] = i;
  for (let i = 0; i < 8; i++) s[CP + i] = i;
  return s;
}

/** Apply moves ("R U R'" string or array of tokens) and return a new state. */
export function applyMoves(state: CubeState, moves: string | readonly Move[]): CubeState {
  const tokens = typeof moves === 'string' ? moves.split(/\s+/).filter(Boolean) : moves;
  let current = state;
  for (const t of tokens) current = applyMoveIndex(current, moveIndex(t));
  return current;
}

export function isSolved(state: CubeState): boolean {
  for (let i = 0; i < 12; i++) if (state[EP + i] !== i || state[EO + i] !== 0) return false;
  for (let i = 0; i < 8; i++) if (state[CP + i] !== i || state[CO + i] !== 0) return false;
  return true;
}

export function invertMove(move: Move): Move {
  const idx = moveIndex(move);
  return [MOVES[idx][0], MOVES[idx].endsWith("'") ? '' : MOVES[idx].endsWith('2') ? '2' : "'"].join('');
}

export function invertMoves(moves: readonly Move[]): Move[] {
  return moves.map(invertMove).reverse();
}

export type FaceColors = Readonly<Record<Face, readonly CubeColor[]>>;

/** 6 faces x 9 stickers, see the layout documented at the top of this file. */
export function getFaceColors(state: CubeState): FaceColors {
  const colorAt = (facelet: number): CubeColor => SOLVED_FACE_COLORS[FACES[Math.floor(facelet / 9)]];
  const facelets: CubeColor[] = Array.from({ length: 54 }, (_, i) => colorAt(i));
  const place = (stk: number[][], offset: number, n: number) => {
    stk.forEach((slotStickers, s) => {
      const piece = state[offset + s];
      const ori = state[offset + (n === 2 ? 12 : 8) + s];
      stk[piece].forEach((home, k) => {
        facelets[slotStickers[(k + ori) % n]] = colorAt(home);
      });
    });
  };
  place(EDGE_STK, EP, 2);
  place(CORNER_STK, CP, 3);
  const out = {} as Record<Face, CubeColor[]>;
  FACES.forEach((f, i) => {
    out[f] = facelets.slice(i * 9, i * 9 + 9);
  });
  return out;
}

/** Home faces of a piece's stickers, e.g. edge 4 (DF) -> ['D', 'F']. */
export function pieceFaces(kind: 'edge' | 'corner', piece: number): readonly Face[] {
  return [...(kind === 'edge' ? EDGE_NAMES[piece] : CORNER_STICKERS[piece])] as Face[];
}

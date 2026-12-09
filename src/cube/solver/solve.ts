import {
  applyMoveIndex,
  applyMoves,
  CO,
  CP,
  EO,
  EP,
  FACES,
  isSolved,
  moveIndex,
  MOVES,
  pieceFaces,
  SOLVED_FACE_COLORS,
  type CubeColor,
  type CubeState,
  type Face,
  type Move,
} from '../cube';
import { daisyCount, isDaisy, isFirstTwoLayers, isWhiteCross, isWhiteLayer } from './invariants';
import { simplifyMoves } from './simplify';

export type StageId =
  | 'daisy'
  | 'white-cross'
  | 'white-corners'
  | 'second-layer'
  | 'yellow-cross'
  | 'yellow-edges'
  | 'yellow-corners-position'
  | 'yellow-corners-orient';

export const STAGE_IDS: readonly StageId[] = [
  'daisy',
  'white-cross',
  'white-corners',
  'second-layer',
  'yellow-cross',
  'yellow-edges',
  'yellow-corners-position',
  'yellow-corners-orient',
];

export interface Stage {
  id: StageId;
  /** English placeholder; the UI translates by stage id. */
  title: string;
  /** English placeholder; the UI translates by stage id. */
  goal: string;
  /** Simplified moves from {U,D,L,R,F,B} x {'', "'", '2'}; whole-cube orientation never changes. */
  moves: Move[];
}

const STAGE_TEXT: Record<StageId, { title: string; goal: string }> = {
  daisy: { title: 'Daisy', goal: 'Put the four white edges around the yellow centre on top.' },
  'white-cross': { title: 'White cross', goal: 'Match each white edge with its side centre and move it to the bottom.' },
  'white-corners': { title: 'White corners', goal: 'Place the four white corners to finish the white layer.' },
  'second-layer': { title: 'Second layer', goal: 'Insert the four middle-layer edges.' },
  'yellow-cross': { title: 'Yellow cross', goal: 'Turn the yellow edges so a yellow cross shows on top.' },
  'yellow-edges': { title: 'Yellow edges', goal: 'Move the yellow edges so their sides match the centres.' },
  'yellow-corners-position': { title: 'Yellow corners position', goal: 'Move the yellow corners to their correct spots.' },
  'yellow-corners-orient': { title: 'Yellow corners orientation', goal: 'Twist the yellow corners until the cube is solved.' },
};

const split = (alg: string): Move[] => alg.split(/\s+/).filter(Boolean);
const prime = (face: Face): Move => `${face}'`;

/** Face seen to the right / left of a given front face when looking from above (yellow on top). */
const RIGHT_OF: Record<string, Face> = { F: 'R', R: 'B', B: 'L', L: 'F' };
const LEFT_OF: Record<string, Face> = { F: 'L', L: 'B', B: 'R', R: 'F' };
/** U-layer edge slot (UF UR UB UL = 0..3) lying below each side face. */
const U_EDGE_SLOT_OF_FACE: Record<string, number> = { F: 0, R: 1, B: 2, L: 3 };
const FACE_OF_CENTER_COLOR = new Map<CubeColor, Face>(FACES.map((f) => [SOLVED_FACE_COLORS[f], f]));

/** Moves for k clockwise U turns (k in 0..3). */
const uTurns = (k: number): Move[] => (k === 0 ? [] : k === 1 ? ['U'] : k === 2 ? ['U2'] : ["U'"]);

class Cursor {
  state: CubeState;
  moves: Move[] = [];
  constructor(state: CubeState) {
    this.state = state;
  }
  do(moves: readonly Move[]): void {
    this.state = applyMoves(this.state, moves);
    this.moves.push(...moves);
  }
}

interface Macro {
  moves: Move[];
  indices: number[];
  /** Macros in the same group never follow each other (e.g. two U turns in a row). */
  group?: string;
  axis?: number;
  order?: number;
}

function macro(moves: Move[], extra: Partial<Macro> = {}): Macro {
  return { moves, indices: moves.map(moveIndex), ...extra };
}

/** Iterative deepening over macro sequences; returns the cheapest sequence at the shallowest depth. */
function searchMacros(
  start: CubeState,
  macros: readonly Macro[],
  goal: (s: CubeState) => boolean,
  maxDepth: number,
  firstOnly = false,
): Move[] {
  if (goal(start)) return [];
  for (let depth = 1; depth <= maxDepth; depth++) {
    let best: Macro[] | null = null;
    let bestCost = Infinity;
    const path: Macro[] = [];
    const dfs = (state: CubeState, remaining: number, cost: number): boolean => {
      if (remaining === 0) {
        if (goal(state) && cost < bestCost) {
          best = [...path];
          bestCost = cost;
          return firstOnly;
        }
        return false;
      }
      const prev = path[path.length - 1];
      for (const m of macros) {
        if (prev && m.group !== undefined && prev.group === m.group) continue;
        if (prev && m.axis !== undefined && prev.axis === m.axis && m.order! < prev.order!) continue;
        let next = state;
        for (const idx of m.indices) next = applyMoveIndex(next, idx);
        path.push(m);
        const stop = dfs(next, remaining - 1, cost + m.moves.length);
        path.pop();
        if (stop) return true;
      }
      return false;
    };
    dfs(start, depth, 0);
    if (best) return (best as Macro[]).flatMap((m) => m.moves);
  }
  throw new Error('Solver: no solution found within the search depth');
}

const SINGLE_MOVES: Macro[] = MOVES.map((m) => {
  const face = FACES.indexOf(m[0] as Face);
  // Faces are ordered U R F D L B: opposite pairs are (U,D) = 0/3, (R,L) = 1/4, (F,B) = 2/5.
  return macro([m], { group: m[0], axis: face % 3, order: face });
});

const U_MACROS: Macro[] = [macro(['U'], { group: 'U' }), macro(['U2'], { group: 'U' }), macro(["U'"], { group: 'U' })];

// --- Stage 1: daisy -------------------------------------------------------------------

function solveDaisy(c: Cursor): void {
  while (!isDaisy(c.state)) {
    const n = daisyCount(c.state);
    c.do(searchMacros(c.state, SINGLE_MOVES, (s) => daisyCount(s) > n, 6, true));
  }
}

// --- Stage 2: white cross -------------------------------------------------------------

const D_FACE_OF_EDGE = ['F', 'R', 'B', 'L'] as const; // edge pieces 4..7 (DF DR DB DL)

function solveWhiteCross(c: Cursor): void {
  while (!isWhiteCross(c.state)) {
    // Daisy edges not yet moved down: white edge piece 4..7 in a U slot.
    let best: { turns: number; piece: number } | null = null;
    for (let slot = 0; slot < 4; slot++) {
      const piece = c.state[EP + slot];
      if (piece < 4 || piece > 7) continue;
      const turns = (((slot - (piece - 4)) % 4) + 4) % 4; // a clockwise U turn lowers the slot index
      if (!best || turns < best.turns) best = { turns, piece };
    }
    if (!best) throw new Error('Solver: white cross needs a daisy');
    c.do([...uTurns(best.turns), `${D_FACE_OF_EDGE[best.piece - 4]}2`]);
  }
}

// --- Stage 3: white corners -----------------------------------------------------------

/** Frame (front, right) that handles bottom corner slot DFR, DBR, DBL, DFL (pieces 4..7). */
const CORNER_FRAME_FRONT: Face[] = ['F', 'L', 'B', 'R'];

function sexy(slotIndex: number): Move[] {
  const r = RIGHT_OF[CORNER_FRAME_FRONT[slotIndex - 4]];
  return [r, 'U', prime(r), "U'"];
}

function solveWhiteCorners(c: Cursor): void {
  for (let guard = 0; !isWhiteLayer(c.state); guard++) {
    if (guard > 40) throw new Error('Solver: white corners did not converge');
    for (let piece = 4; piece < 8; piece++) {
      const slot = [...Array(8).keys()].find((s) => c.state[CP + s] === piece)!;
      if (slot === piece && c.state[CO + slot] === 0) continue;
      if (slot >= 4) {
        c.do(sexy(slot)); // pop the misplaced corner up to the top layer
        break;
      }
      const turns = (((slot - ((8 - piece) % 4)) % 4) + 4) % 4; // top slot above bottom slot; a U turn lowers the index
      c.do(uTurns(turns));
      for (let i = 0; i < 6 && !(c.state[CP + piece] === piece && c.state[CO + piece] === 0); i++) c.do(sexy(piece));
      break;
    }
  }
}

// --- Stage 4: second layer ------------------------------------------------------------

function rightInsertion(front: Face): Move[] {
  const r = RIGHT_OF[front];
  return ['U', r, "U'", prime(r), "U'", prime(front), 'U', front];
}

function leftInsertion(front: Face): Move[] {
  const l = LEFT_OF[front];
  return ["U'", prime(l), 'U', l, 'U', front, "U'", prime(front)];
}

const colorOf = (face: Face): CubeColor => SOLVED_FACE_COLORS[face];
/** Front face whose right-insertion fills middle slot FR, FL, BR, BL (pieces 8..11). */
const MIDDLE_SLOT_FRAME: Face[] = ['F', 'L', 'R', 'B'];

function solveSecondLayer(c: Cursor): void {
  for (let guard = 0; !isFirstTwoLayers(c.state); guard++) {
    if (guard > 40) throw new Error('Solver: second layer did not converge');
    let best: { turns: number; front: Face; right: boolean } | null = null;
    for (let slot = 0; slot < 4; slot++) {
      const piece = c.state[EP + slot];
      if (piece < 8) continue;
      const colors = pieceFaces('edge', piece).map(colorOf);
      const ori = c.state[EO + slot];
      const topColor = colors[ori];
      const sideColor = colors[1 - ori];
      const front = FACE_OF_CENTER_COLOR.get(sideColor)!;
      const topFace = FACE_OF_CENTER_COLOR.get(topColor)!;
      const turns = (((slot - U_EDGE_SLOT_OF_FACE[front]) % 4) + 4) % 4;
      if (!best || turns < best.turns) best = { turns, front, right: topFace === RIGHT_OF[front] };
    }
    if (best) {
      c.do([...uTurns(best.turns), ...(best.right ? rightInsertion(best.front) : leftInsertion(best.front))]);
      continue;
    }
    // No middle-layer edge on top: eject one that is in the wrong place or flipped.
    const wrong = [8, 9, 10, 11].find((s) => c.state[EP + s] !== s || c.state[EO + s] !== 0)!;
    c.do(rightInsertion(MIDDLE_SLOT_FRAME[wrong - 8]));
  }
}

// --- Stages 5-8: yellow layer ---------------------------------------------------------

const yellowCrossGoal = (s: CubeState): boolean => [0, 1, 2, 3].every((e) => s[EO + e] === 0);
const yellowEdgesGoal = (s: CubeState): boolean => [0, 1, 2, 3].every((e) => s[EP + e] === e);
const yellowCornersGoal = (s: CubeState): boolean => [0, 1, 2, 3].every((k) => s[CP + k] === k);

function solveYellowCross(c: Cursor): void {
  const alg = macro(split("F R U R' U' F'"));
  c.do(searchMacros(c.state, [...U_MACROS, alg], yellowCrossGoal, 6));
}

function solveYellowEdges(c: Cursor): void {
  const alg = macro(split("R U R' U R U2 R' U"));
  c.do(searchMacros(c.state, [...U_MACROS, alg], yellowEdgesGoal, 7));
}

function solveYellowCornersPosition(c: Cursor): void {
  const algs = (['F', 'R', 'B', 'L'] as const).map((f) => {
    const r = RIGHT_OF[f];
    const l = LEFT_OF[f];
    return macro(['U', r, "U'", prime(l), 'U', prime(r), "U'", l]);
  });
  c.do(searchMacros(c.state, algs, yellowCornersGoal, 4));
}

function solveYellowCornersOrient(c: Cursor): void {
  if (isSolved(c.state)) return;
  const twist = split("R' D' R D");
  for (let corner = 0; corner < 4; corner++) {
    // Stop when the sticker on top of the front-right corner is yellow (piece 0..3, oriented).
    for (let i = 0; i < 6 && !(c.state[CP] < 4 && c.state[CO] === 0); i++) c.do(twist);
    c.do(['U']); // next unsolved corner to the front-right-top slot
  }
  for (let k = 0; k < 4 && !isSolved(c.state); k++) c.do(['U']);
}


// --- Public API -----------------------------------------------------------------------

const STAGE_SOLVERS: Record<StageId, (c: Cursor) => void> = {
  daisy: solveDaisy,
  'white-cross': solveWhiteCross,
  'white-corners': solveWhiteCorners,
  'second-layer': solveSecondLayer,
  'yellow-cross': solveYellowCross,
  'yellow-edges': solveYellowEdges,
  'yellow-corners-position': solveYellowCornersPosition,
  'yellow-corners-orient': solveYellowCornersOrient,
};

/**
 * Solve with the beginner layer-by-layer method (yellow centre up, white cross on the bottom),
 * returning the eight stages in order. Applying all stage moves in order solves the cube.
 * Moves are simplified per stage only; no cube rotations are ever used.
 */
export function solveByStages(state: CubeState): Stage[] {
  let current = state;
  return STAGE_IDS.map((id) => {
    const cursor = new Cursor(current);
    STAGE_SOLVERS[id](cursor);
    current = cursor.state;
    const moves = simplifyMoves(cursor.moves);
    return { id, ...STAGE_TEXT[id], moves };
  });
}

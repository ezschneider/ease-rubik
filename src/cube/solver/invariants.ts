import { CO, CP, EO, EP, type CubeState } from '../cube';

// Slot/piece indices (see cube.ts): edges UF UR UB UL DF DR DB DL FR FL BR BL,
// corners UFR UBR UBL UFL DFR DFL DBL DBR. Yellow is on U, white on D.

const range = (from: number, to: number): number[] => Array.from({ length: to - from }, (_, i) => from + i);
const U_EDGES = range(0, 4);
const D_EDGES = range(4, 8);
const MIDDLE_EDGES = range(8, 12);
const U_CORNERS = range(0, 4);
const D_CORNERS = range(4, 8);

const edgeHome = (s: CubeState, slot: number): boolean => s[EP + slot] === slot && s[EO + slot] === 0;
const cornerHome = (s: CubeState, slot: number): boolean => s[CP + slot] === slot && s[CO + slot] === 0;

/** Number of white edges sitting in a top-layer slot with the white sticker facing up. */
export function daisyCount(s: CubeState): number {
  return U_EDGES.filter((slot) => s[EP + slot] >= 4 && s[EP + slot] < 8 && s[EO + slot] === 0).length;
}

/** Daisy: the four white edges around the yellow centre, white stickers up. */
export const isDaisy = (s: CubeState): boolean => daisyCount(s) === 4;
/** White cross on the bottom, edges matching the side centres. */
export const isWhiteCross = (s: CubeState): boolean => D_EDGES.every((e) => edgeHome(s, e));
/** Whole white layer (cross + corners) solved. */
export const isWhiteLayer = (s: CubeState): boolean => isWhiteCross(s) && D_CORNERS.every((c) => cornerHome(s, c));
/** First two layers solved. */
export const isFirstTwoLayers = (s: CubeState): boolean => isWhiteLayer(s) && MIDDLE_EDGES.every((e) => edgeHome(s, e));
/** First two layers solved and all four yellow edges oriented (yellow facing up). */
export const isYellowCross = (s: CubeState): boolean => isFirstTwoLayers(s) && U_EDGES.every((e) => s[EO + e] === 0);
/** Yellow cross with every top edge in its own slot. */
export const isYellowEdges = (s: CubeState): boolean => isYellowCross(s) && U_EDGES.every((e) => s[EP + e] === e);
/** Yellow edges done and every top corner in its own slot (orientation may be wrong). */
export const isYellowCornersPositioned = (s: CubeState): boolean =>
  isYellowEdges(s) && U_CORNERS.every((c) => s[CP + c] === c);

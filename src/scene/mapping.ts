import { FACES, type CubeColor, type FaceColors, type Face, type Move } from '../cube';

/**
 * Pure geometry <-> engine mapping. Scene coordinates: +x = R, +y = U, +z = F (the camera
 * looks at the F/R/U corner). Cubie grid positions are integers in -1..1 on each axis.
 */
export type Vec3 = readonly [number, number, number];
export type Axis = 0 | 1 | 2;

export const FACE_NORMALS: Readonly<Record<Face, Vec3>> = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  R: [1, 0, 0],
  L: [-1, 0, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
};

/** All 27 grid positions (center cubie included). */
export const CUBIE_POSITIONS: readonly Vec3[] = (() => {
  const out: Vec3[] = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) out.push([x, y, z]);
  return out;
})();

/** Faces of a cubie at `pos` that point outside the cube. */
export function exposedFaces(pos: Vec3): Face[] {
  return FACES.filter((f) => {
    const n = FACE_NORMALS[f];
    return pos[0] * n[0] + pos[1] * n[1] + pos[2] * n[2] === 1;
  });
}

/**
 * Index (0..8, row-major as in the engine's net layout, seen from outside) of the sticker at
 * grid position `pos` pointing along `face`.
 */
export function stickerIndex(pos: Vec3, face: Face): number {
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
  return row * 3 + col;
}

/** Flat sticker slot 0..53 = faceIndex * 9 + stickerIndex. */
export function stickerSlot(pos: Vec3, face: Face): number {
  return FACES.indexOf(face) * 9 + stickerIndex(pos, face);
}

/** Color of the sticker at `pos` pointing along `face`, from engine face colors. */
export function stickerColor(colors: FaceColors, pos: Vec3, face: Face): CubeColor {
  return colors[face][stickerIndex(pos, face)];
}

export interface TurnSpec {
  face: Face;
  axis: Axis;
  /** Layer coordinate along `axis` (+1 or -1). */
  layer: 1 | -1;
  /** Number of 90-degree turns about the +axis (right-hand rule); negative = opposite. */
  quarterTurns: -2 | -1 | 1 | 2;
  /** Rotation angle in radians about the +axis (quarterTurns * PI/2). */
  angle: number;
  /** True for X2 (single 180-degree turn). */
  half: boolean;
  /** True when the turn is clockwise as seen from outside the face (X and X2). */
  clockwise: boolean;
}

/** Turn geometry of a move token. A clockwise turn seen from outside is -90 degrees about the face normal. */
export function turnSpec(move: Move): TurnSpec {
  const face = move[0] as Face;
  if (!FACES.includes(face)) throw new Error(`Unknown move: ${move}`);
  const n = FACE_NORMALS[face];
  const axis = (n[0] !== 0 ? 0 : n[1] !== 0 ? 1 : 2) as Axis;
  const sign = n[axis] as 1 | -1;
  const half = move.includes('2');
  const prime = !half && move.endsWith("'");
  const mult = half ? 2 : prime ? -1 : 1;
  const quarterTurns = (-sign * mult) as TurnSpec['quarterTurns'];
  return {
    face,
    axis,
    layer: sign,
    quarterTurns,
    angle: (quarterTurns * Math.PI) / 2,
    half,
    clockwise: !prime,
  };
}

export function inLayer(pos: Vec3, spec: Pick<TurnSpec, 'axis' | 'layer'>): boolean {
  return pos[spec.axis] === spec.layer;
}

function quarterOnce(v: Vec3, axis: Axis): Vec3 {
  const [x, y, z] = v;
  // +90 degrees about the +axis (right-hand rule).
  if (axis === 0) return [x, -z, y];
  if (axis === 1) return [z, y, -x];
  return [-y, x, z];
}

/** Rotate an integer grid vector by `quarterTurns` * 90 degrees about the +axis. */
export function rotateGrid(v: Vec3, axis: Axis, quarterTurns: number): Vec3 {
  const times = ((quarterTurns % 4) + 4) % 4;
  let out = v;
  for (let i = 0; i < times; i++) out = quarterOnce(out, axis);
  // Normalize -0 to 0 so equality checks are predictable.
  return [out[0] + 0, out[1] + 0, out[2] + 0];
}

/** Face whose outward normal equals `n`. */
export function faceOfNormal(n: Vec3): Face {
  const f = FACES.find((face) => {
    const fn = FACE_NORMALS[face];
    return fn[0] === n[0] && fn[1] === n[1] && fn[2] === n[2];
  });
  if (!f) throw new Error(`Not a face normal: ${n.join(',')}`);
  return f;
}

/** One sticker with its grid position, outward face and displayed color. */
export interface PlacedSticker {
  pos: Vec3;
  face: Face;
  slot: number;
  color: CubeColor;
}

/** The 54 stickers as rendered for the given face colors (cubie position + face normal -> engine sticker). */
export function placeStickers(colors: FaceColors): PlacedSticker[] {
  const out: PlacedSticker[] = [];
  for (const pos of CUBIE_POSITIONS) {
    for (const face of exposedFaces(pos)) {
      out.push({ pos, face, slot: stickerSlot(pos, face), color: stickerColor(colors, pos, face) });
    }
  }
  return out;
}

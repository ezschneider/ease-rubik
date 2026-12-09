import type { Move } from '../cube';

const OPPOSITE: Record<string, string> = { U: 'D', D: 'U', L: 'R', R: 'L', F: 'B', B: 'F' };

function turns(move: Move): number {
  return move.endsWith('2') ? 2 : move.endsWith("'") ? 3 : 1;
}

function toMove(face: string, quarterTurns: number): Move | null {
  switch (quarterTurns % 4) {
    case 1: return face;
    case 2: return `${face}2`;
    case 3: return `${face}'`;
    default: return null;
  }
}

/**
 * Cancel and merge consecutive moves of the same face (X X' -> nothing, X X -> X2,
 * X2 X -> X', ...). Moves on the opposite face commute, so they are looked through
 * (U D U' -> D). Does not change the resulting cube state.
 */
export function simplifyMoves(moves: readonly Move[]): Move[] {
  const out: { face: string; q: number }[] = [];
  for (const m of moves) {
    const face = m[0];
    let q = turns(m);
    // Walk back over opposite-face moves to find a same-face move to merge with.
    let i = out.length - 1;
    while (i >= 0 && out[i].face === OPPOSITE[face]) i--;
    if (i >= 0 && out[i].face === face) {
      q = (out[i].q + q) % 4;
      if (q === 0) out.splice(i, 1);
      else out[i].q = q;
    } else {
      out.push({ face, q });
    }
  }
  return out.map((o) => toMove(o.face, o.q)!);
}

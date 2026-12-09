import type { Move } from '../cube';
import { ptBR } from '../i18n/pt-BR.ts';

type FaceKey = keyof typeof ptBR.moves.faces;

/** Plain-language sentence for a move, e.g. "R" -> "Gire a face da direita para cima". */
export function moveToWords(move: Move): string {
  const face = move[0] as FaceKey;
  const faceName = ptBR.moves.faces[face];
  if (!faceName) throw new Error(`Unknown move: ${move}`);
  if (move.endsWith('2')) return ptBR.moves.half(faceName);
  const direction = move.endsWith("'") ? ptBR.moves.anticlockwise[face] : ptBR.moves.clockwise[face];
  return ptBR.moves.turn(faceName, direction);
}

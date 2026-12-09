import { describe, expect, it } from 'vitest';
import { MOVES } from '../cube';
import { moveToWords } from './moveWords.ts';

describe('moveToWords', () => {
  it('describes all 18 moves with distinct sentences', () => {
    expect(MOVES).toHaveLength(18);
    const sentences = MOVES.map(moveToWords);
    expect(new Set(sentences).size).toBe(18);
    for (const s of sentences) expect(s.startsWith('Gire a face')).toBe(true);
  });

  it.each([
    ['R', 'Gire a face da direita para cima'],
    ["R'", 'Gire a face da direita para baixo'],
    ['R2', 'Gire a face da direita meia volta (duas vezes)'],
    ['L', 'Gire a face da esquerda para baixo'],
    ["L'", 'Gire a face da esquerda para cima'],
    ['U', 'Gire a face de cima para a esquerda'],
    ["U'", 'Gire a face de cima para a direita'],
    ['D', 'Gire a face de baixo para a direita'],
    ["D'", 'Gire a face de baixo para a esquerda'],
    ['F', 'Gire a face da frente no sentido horário'],
    ["F'", 'Gire a face da frente no sentido anti-horário'],
    ['B', 'Gire a face de trás no sentido horário'],
    ["B'", 'Gire a face de trás no sentido anti-horário'],
    ['U2', 'Gire a face de cima meia volta (duas vezes)'],
    ['D2', 'Gire a face de baixo meia volta (duas vezes)'],
    ['L2', 'Gire a face da esquerda meia volta (duas vezes)'],
    ['F2', 'Gire a face da frente meia volta (duas vezes)'],
    ['B2', 'Gire a face de trás meia volta (duas vezes)'],
  ])('%s -> %s', (move, expected) => {
    expect(moveToWords(move)).toBe(expected);
  });

  it('rejects unknown moves', () => {
    expect(() => moveToWords('X')).toThrow();
  });
});

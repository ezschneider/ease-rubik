import { describe, expect, it } from 'vitest';
import { MOVES } from '../cube';
import { moveToWords } from './moveWords.ts';

describe('moveToWords', () => {
  it('describes all 18 moves with distinct sentences', () => {
    expect(MOVES).toHaveLength(18);
    const sentences = MOVES.map(moveToWords);
    expect(new Set(sentences).size).toBe(18);
    for (const s of sentences) expect(s.startsWith('Gire o lado')).toBe(true);
  });

  it.each([
    ['R', 'Gire o lado da direita para cima'],
    ["R'", 'Gire o lado da direita para baixo'],
    ['R2', 'Gire o lado da direita meia volta (duas vezes)'],
    ['L', 'Gire o lado da esquerda para baixo'],
    ["L'", 'Gire o lado da esquerda para cima'],
    ['U', 'Gire o lado de cima para a esquerda'],
    ["U'", 'Gire o lado de cima para a direita'],
    ['D', 'Gire o lado de baixo para a direita'],
    ["D'", 'Gire o lado de baixo para a esquerda'],
    ['F', 'Gire o lado da frente como os ponteiros do relógio'],
    ["F'", 'Gire o lado da frente ao contrário dos ponteiros do relógio'],
    ['B', 'Gire o lado de trás como os ponteiros do relógio'],
    ["B'", 'Gire o lado de trás ao contrário dos ponteiros do relógio'],
    ['U2', 'Gire o lado de cima meia volta (duas vezes)'],
    ['D2', 'Gire o lado de baixo meia volta (duas vezes)'],
    ['L2', 'Gire o lado da esquerda meia volta (duas vezes)'],
    ['F2', 'Gire o lado da frente meia volta (duas vezes)'],
    ['B2', 'Gire o lado de trás meia volta (duas vezes)'],
  ])('%s -> %s', (move, expected) => {
    expect(moveToWords(move)).toBe(expected);
  });

  it('rejects unknown moves', () => {
    expect(() => moveToWords('X')).toThrow();
  });
});

import { describe, expect, it } from 'vitest';
import { STAGE_IDS } from '../cube';
import { ptBR } from './pt-BR.ts';

describe('pt-BR copy', () => {
  it('has a title and goal for every stage id', () => {
    for (const id of STAGE_IDS) {
      expect(ptBR.stages[id].title.length).toBeGreaterThan(0);
      expect(ptBR.stages[id].goal.length).toBeGreaterThan(0);
    }
    expect(Object.keys(ptBR.stages).sort()).toEqual([...STAGE_IDS].sort());
  });
});

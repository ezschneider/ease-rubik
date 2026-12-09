import { describe, expect, it } from 'vitest';
import { ptBR } from './i18n/pt-BR.ts';

describe('smoke', () => {
  it('exposes the application name', () => {
    expect(ptBR.appName).toBe('ease-rubik');
  });
});

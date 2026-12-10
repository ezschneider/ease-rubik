import type { ComponentProps } from 'react';
import { CubeCanvas } from '../scene';
import { ptBR } from '../i18n/pt-BR.ts';

/** The 3D cube with an accessible name. The move text lives in a separate aria-live region. */
export function CubeView(props: ComponentProps<typeof CubeCanvas>) {
  return (
    <div role="img" aria-label={ptBR.cubeLabel}>
      <CubeCanvas {...props} />
    </div>
  );
}

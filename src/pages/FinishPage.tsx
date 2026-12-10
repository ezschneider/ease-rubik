import { useMemo } from 'react';
import { createSolved } from '../cube';
import { CubeView } from '../components/CubeView.tsx';
import { useScreenFocus } from '../components/useScreenFocus.ts';
import { ptBR } from '../i18n/pt-BR.ts';
import { Confetti } from '../components/Confetti.tsx';
import { Trophy } from '../components/Trophy.tsx';

interface Props {
  reducedMotion: boolean;
  onRestart: () => void;
}

const noop = () => {};

export function FinishPage({ reducedMotion, onRestart }: Props) {
  const base = useMemo(() => createSolved(), []);
  const headingRef = useScreenFocus(ptBR.finish.title);
  return (
    <section className="screen finish">
      {!reducedMotion && <Confetti />}
      <div className="cube-area">
        <CubeView
          baseState={base}
          moves={[]}
          position={0}
          speed={1}
          reducedMotion={reducedMotion}
          mood="celebrate"
          showNextMove={false}
          resetCameraSignal={0}
          onPositionReached={noop}
        />
      </div>
      <div className="panel">
        <Trophy />
        <h1 className="display title finish-title" ref={headingRef} tabIndex={-1}>{ptBR.finish.title}</h1>
        <p className="lead">{ptBR.finish.body}</p>
        <button type="button" className="btn btn-primary" data-testid="finish-restart" onClick={onRestart}>
          {ptBR.finish.restart}
        </button>
      </div>
    </section>
  );
}

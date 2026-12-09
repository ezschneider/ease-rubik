import { useMemo } from 'react';
import { createSolved } from '../cube';
import { CubeCanvas } from '../scene';
import { ptBR } from '../i18n/pt-BR.ts';
import { Confetti } from '../components/Confetti.tsx';

interface Props {
  colorBlind: boolean;
  reducedMotion: boolean;
  onRestart: () => void;
}

const noop = () => {};

export function FinishPage({ colorBlind, reducedMotion, onRestart }: Props) {
  const base = useMemo(() => createSolved(), []);
  return (
    <section className="screen finish">
      {!reducedMotion && <Confetti />}
      <div className="cube-area">
        <CubeCanvas
          baseState={base}
          moves={[]}
          position={0}
          speed={1}
          reducedMotion={reducedMotion}
          colorBlind={colorBlind}
          mood="celebrate"
          showNextMove={false}
          resetCameraSignal={0}
          onPositionReached={noop}
        />
      </div>
      <div className="panel">
        <h1 className="display title">{ptBR.finish.title}</h1>
        <p className="lead">{ptBR.finish.body}</p>
        <button type="button" className="btn btn-primary" data-testid="finish-restart" onClick={onRestart}>
          {ptBR.finish.restart}
        </button>
      </div>
    </section>
  );
}

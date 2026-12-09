import { useMemo } from 'react';
import { createSolved } from '../cube';
import { CubeCanvas } from '../scene';
import { ptBR } from '../i18n/pt-BR.ts';

interface Props {
  hasSaved: boolean;
  colorBlind: boolean;
  reducedMotion: boolean;
  onStart: () => void;
  onResume: () => void;
}

const noop = () => {};

export function HomePage({ hasSaved, colorBlind, reducedMotion, onStart, onResume }: Props) {
  const base = useMemo(() => createSolved(), []);
  return (
    <section className="screen home">
      <div className="cube-area">
        <CubeCanvas
          baseState={base}
          moves={[]}
          position={0}
          speed={1}
          reducedMotion={reducedMotion}
          colorBlind={colorBlind}
          mood="spin"
          showNextMove={false}
          resetCameraSignal={0}
          onPositionReached={noop}
        />
      </div>
      <div className="panel">
        <h1 className="display title">{ptBR.appName}</h1>
        <p className="lead">{ptBR.tagline}</p>
        <button type="button" className="btn btn-primary" data-testid="home-start" onClick={onStart}>
          {ptBR.home.start}
        </button>
        {hasSaved && (
          <button type="button" className="btn" data-testid="home-resume" onClick={onResume}>
            {ptBR.home.resume}
          </button>
        )}
        <p className="hint">{ptBR.home.grabCube}</p>
      </div>
    </section>
  );
}

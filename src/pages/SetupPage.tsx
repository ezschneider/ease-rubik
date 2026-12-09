import { useMemo } from 'react';
import { createSolved, seededScramble } from '../cube';
import { CubeCanvas, type Speed } from '../scene';
import { ptBR } from '../i18n/pt-BR.ts';
import { moveToWords } from '../components/moveWords.ts';
import { usePlayback } from '../components/playback.ts';
import { PlaybackControls } from '../components/PlaybackControls.tsx';
import { useShortcuts } from '../components/useShortcuts.ts';

interface Props {
  seed: number;
  colorBlind: boolean;
  reducedMotion: boolean;
  initialSpeed: Speed;
  onReady: () => void;
}

export function SetupPage({ seed, colorBlind, reducedMotion, initialSpeed, onReady }: Props) {
  const scramble = useMemo(() => seededScramble(seed), [seed]);
  const base = useMemo(() => createSolved(), []);
  const pb = usePlayback(scramble.length, 0, initialSpeed);
  const { position, playing, speed } = pb.state;
  const started = position > 0 || playing;
  const done = position >= scramble.length;
  const words = position > 0 ? moveToWords(scramble[position - 1]) : '';

  useShortcuts({
    toggle: started ? pb.toggle : undefined,
    prev: pb.prev,
    next: pb.next,
    confirm: done ? onReady : undefined,
  });

  return (
    <section className="screen step-screen setup-screen">
      <div className="step-head">
        <h1 className="display h1">{ptBR.setup.title}</h1>
      </div>
      <div className="cube-area">
        <CubeCanvas
          baseState={base}
          moves={scramble}
          position={position}
          speed={speed}
          reducedMotion={reducedMotion}
          colorBlind={colorBlind}
          mood="idle"
          showNextMove={false}
          resetCameraSignal={0}
          onPositionReached={pb.onPositionReached}
        />
      </div>
      <div className="panel">
        <details className="card move-card hold">
          <summary>{ptBR.setup.holdTitle}</summary>
          <p>{ptBR.setup.holdBody}</p>
          <p className="hint">{ptBR.setup.mismatchHint}</p>
        </details>
        {!started ? (
          <>
            <p>{ptBR.setup.scrambleIntro}</p>
            <button type="button" className="btn btn-primary" data-testid="setup-scramble" onClick={pb.play}>
              {ptBR.setup.scramble}
            </button>
          </>
        ) : (
          <>
            <p className="move-now" data-testid="move-text">
              {words}
            </p>
            {!done && <p className="hint">{ptBR.step.moveOf(position, scramble.length)}</p>}
            <div className="sr-only" aria-live="polite">
              {words}
            </div>
            <PlaybackControls
              playing={playing}
              position={position}
              total={scramble.length}
              speed={speed}
              onToggle={pb.toggle}
              onPrev={pb.prev}
              onNext={pb.next}
              onReplay={pb.replay}
              onSpeed={pb.setSpeed}
              hideSpeed={done}
            />
          </>
        )}
        {done && (
          <>
            <p>{ptBR.setup.doneHint}</p>
            <button type="button" className="btn btn-primary pop" data-testid="setup-ready" onClick={onReady}>
              {ptBR.setup.ready}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

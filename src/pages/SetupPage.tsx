import { useMemo } from 'react';
import { createSolved, seededScramble } from '../cube';
import { CubeView } from '../components/CubeView.tsx';
import { useScreenFocus } from '../components/useScreenFocus.ts';
import { ptBR } from '../i18n/pt-BR.ts';
import { moveToWords } from '../components/moveWords.ts';
import { useSteps } from '../components/steps.ts';
import { StepControls } from '../components/StepControls.tsx';
import { useShortcuts } from '../components/useShortcuts.ts';

interface Props {
  seed: number;
  reducedMotion: boolean;
  onReady: () => void;
}

export function SetupPage({ seed, reducedMotion, onReady }: Props) {
  const scramble = useMemo(() => seededScramble(seed), [seed]);
  const base = useMemo(() => createSolved(), []);
  const headingRef = useScreenFocus(ptBR.setup.title);
  const steps = useSteps(scramble.length);
  const { position, shown, turning } = steps;
  const started = shown > 0;
  const done = shown >= scramble.length;
  const words = started ? moveToWords(scramble[shown - 1]) : '';
  const ready = () => {
    if (!turning) onReady();
  };

  useShortcuts({
    toggle: steps.next,
    prev: steps.prev,
    next: steps.next,
    confirm: done ? ready : undefined,
  });

  return (
    <section className="screen step-screen setup-screen">
      <div className="step-head">
        <h1 className="display h1" ref={headingRef} tabIndex={-1}>
          {ptBR.setup.title}
        </h1>
      </div>
      <div className="cube-area">
        <CubeView
          baseState={base}
          moves={scramble}
          position={position}
          speed={1}
          reducedMotion={reducedMotion}
          mood="idle"
          showNextMove={false}
          resetCameraSignal={0}
          onPositionReached={steps.onReached}
        />
      </div>
      <div className="panel">
        <details className="card move-card hold">
          <summary>{ptBR.setup.holdTitle}</summary>
          <p>{ptBR.setup.holdBody}</p>
          <p className="hint">{ptBR.setup.mismatchHint}</p>
        </details>
        {!started ? (
          <p>{ptBR.setup.scrambleIntro}</p>
        ) : (
          <>
            <p className="move-now" data-testid="move-text">
              {words}
            </p>
            <p className="hint">{ptBR.step.moveOf(shown, scramble.length)}</p>
            <p className="goal">{done ? ptBR.setup.doneHint : ptBR.setup.copyHint}</p>
          </>
        )}
        <div className="sr-only" aria-live="polite">
          {words}
        </div>
        <StepControls
          label={!started ? ptBR.setup.scramble : done ? ptBR.setup.ready : ptBR.setup.next}
          testId={!started ? 'setup-scramble' : done ? 'setup-ready' : 'control-next'}
          onPrimary={done ? ready : steps.next}
          shown={shown}
          turning={turning}
          onPrev={steps.prev}
          onAgain={steps.again}
        />
      </div>
    </section>
  );
}

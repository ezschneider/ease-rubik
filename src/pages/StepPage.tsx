import { useState } from 'react';
import type { CubeState, Stage } from '../cube';
import { CubeView } from '../components/CubeView.tsx';
import { useScreenFocus } from '../components/useScreenFocus.ts';
import { ptBR } from '../i18n/pt-BR.ts';
import { moveToWords } from '../components/moveWords.ts';
import { useSteps } from '../components/steps.ts';
import { StepControls } from '../components/StepControls.tsx';
import { Dots } from '../components/Dots.tsx';
import { useShortcuts } from '../components/useShortcuts.ts';

interface Props {
  stage: Stage;
  stageIndex: number;
  stageCount: number;
  baseState: CubeState;
  reducedMotion: boolean;
  onNextStage: () => void;
  onRestart: () => void;
}

export function StepPage(props: Props) {
  const { stage, stageIndex, stageCount } = props;
  const text = ptBR.stages[stage.id];
  const total = stage.moves.length;
  const headingRef = useScreenFocus(text.title);
  const steps = useSteps(total);
  const { position, shown, turning } = steps;
  // Bumped to remount the cube when the child starts this stage over.
  const [round, setRound] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [cameraSignal, setCameraSignal] = useState(0);
  const finished = shown >= total;
  const current = shown > 0 ? stage.moves[shown - 1] : null;
  const words = current ? moveToWords(current) : total === 0 ? ptBR.step.nothingToDo : ptBR.step.notStarted;
  const isLast = stageIndex === stageCount - 1;
  const nextStage = () => {
    if (!turning) props.onNextStage();
  };
  const restartStage = () => {
    steps.reset();
    setRound((n) => n + 1);
  };

  useShortcuts({
    toggle: steps.next,
    prev: steps.prev,
    next: steps.next,
    confirm: finished ? nextStage : undefined,
  });

  return (
    <section className="screen step-screen">
      <div className="step-head">
        <div className="step-meta">
          <p className="hint step-count">{ptBR.step.stepOf(stageIndex + 1, stageCount)}</p>
          <Dots total={stageCount} current={stageIndex} />
        </div>
        <h1 className="display h1" data-testid="step-title" ref={headingRef} tabIndex={-1}>
          {text.title}
        </h1>
        <p className="goal">{text.goal}</p>
      </div>
      <div className="cube-area">
        <CubeView
          key={round}
          baseState={props.baseState}
          moves={stage.moves}
          position={position}
          speed={1}
          reducedMotion={props.reducedMotion}
          mood="idle"
          showNextMove={position < total}
          resetCameraSignal={cameraSignal}
          onPositionReached={steps.onReached}
        />
        <button type="button" className="btn btn-small recenter" onClick={() => setCameraSignal((n) => n + 1)}>
          {ptBR.step.centerCamera}
        </button>
      </div>
      <div className="panel">
        <div className="card move-card">
          <p className="move-now" data-testid="move-text">
            {words}
          </p>
          {total > 0 && <p className="hint">{ptBR.step.moveOf(shown, total)}</p>}
          {shown > 0 && !finished && <p className="goal">{ptBR.setup.copyHint}</p>}
          <div className="sr-only" aria-live="polite">
            {words}
          </div>
        </div>

        <StepControls
          label={finished ? (isLast ? ptBR.step.lastStage : ptBR.step.nextStage) : shown === 0 ? ptBR.controls.next : ptBR.setup.next}
          testId={finished ? 'step-next-stage' : 'control-next'}
          onPrimary={finished ? nextStage : steps.next}
          shown={shown}
          turning={turning}
          onPrev={steps.prev}
          onAgain={steps.again}
        />

        <details className="notation">
          <summary>{ptBR.step.showNotation}</summary>
          <p>
            {ptBR.step.notationLabel} <strong>{current ?? '–'}</strong>
          </p>
          <p className="hint">{ptBR.step.legend}</p>
        </details>

        <button type="button" className="link" aria-expanded={helpOpen} onClick={() => setHelpOpen((o) => !o)}>
          {ptBR.step.notSame}
        </button>
        {helpOpen && (
          <div className="card" data-testid="help-panel">
            <h2 className="display h2">{ptBR.step.help.title}</h2>
            <ul>
              {ptBR.step.help.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <div className="controls-row">
              <button type="button" className="btn" onClick={steps.prev} disabled={position === 0}>
                {ptBR.step.help.goBack}
              </button>
              <button type="button" className="btn" onClick={restartStage} disabled={position === 0}>
                {ptBR.step.help.replay}
              </button>
              <button type="button" className="btn" onClick={props.onRestart}>
                {ptBR.step.help.restart}
              </button>
              <button type="button" className="btn" onClick={() => setHelpOpen(false)}>
                {ptBR.step.help.close}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

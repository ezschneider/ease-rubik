import { useState } from 'react';
import type { CubeState, Stage } from '../cube';
import type { Speed } from '../scene';
import { CubeView } from '../components/CubeView.tsx';
import { useScreenFocus } from '../components/useScreenFocus.ts';
import { ptBR } from '../i18n/pt-BR.ts';
import { moveToWords } from '../components/moveWords.ts';
import { usePlayback } from '../components/playback.ts';
import { PlaybackControls } from '../components/PlaybackControls.tsx';
import { Dots } from '../components/Dots.tsx';
import { useShortcuts } from '../components/useShortcuts.ts';

interface Props {
  stage: Stage;
  stageIndex: number;
  stageCount: number;
  baseState: CubeState;
  initialSpeed: Speed;
  reducedMotion: boolean;
  onSpeedChange: (s: Speed) => void;
  onNextStage: () => void;
  onRestart: () => void;
}

export function StepPage(props: Props) {
  const { stage, stageIndex, stageCount } = props;
  const text = ptBR.stages[stage.id];
  const total = stage.moves.length;
  const headingRef = useScreenFocus(text.title);
  const pb = usePlayback(total, stageIndex, props.initialSpeed);
  const { position, playing, speed } = pb.state;
  const [helpOpen, setHelpOpen] = useState(false);
  const [cameraSignal, setCameraSignal] = useState(0);
  const finished = position >= total;
  const current = position > 0 ? stage.moves[position - 1] : null;
  const words = current ? moveToWords(current) : total === 0 ? ptBR.step.nothingToDo : ptBR.step.notStarted;
  const isLast = stageIndex === stageCount - 1;

  useShortcuts({
    toggle: pb.toggle,
    prev: pb.prev,
    next: pb.next,
    confirm: finished ? props.onNextStage : undefined,
  });

  const setSpeed = (s: Speed) => {
    pb.setSpeed(s);
    props.onSpeedChange(s);
  };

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
          baseState={props.baseState}
          moves={stage.moves}
          position={position}
          speed={speed}
          reducedMotion={props.reducedMotion}
          mood="idle"
          showNextMove={position < total}
          resetCameraSignal={cameraSignal}
          onPositionReached={pb.onPositionReached}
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
          {total > 0 && <p className="hint">{ptBR.step.moveOf(position, total)}</p>}
          <div className="sr-only" aria-live="polite">
            {words}
          </div>
        </div>

        <PlaybackControls
          playing={playing}
          position={position}
          total={total}
          speed={speed}
          onToggle={pb.toggle}
          onPrev={pb.prev}
          onNext={pb.next}
          onReplay={pb.replay}
          onSpeed={setSpeed}
          slot={
            finished && (
              <button type="button" className="btn btn-primary pop btn-slot" data-testid="step-next-stage" onClick={props.onNextStage}>
                {isLast ? ptBR.step.lastStage : ptBR.step.nextStage}
              </button>
            )
          }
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
              <button type="button" className="btn" onClick={pb.prev} disabled={position === 0}>
                {ptBR.step.help.goBack}
              </button>
              <button type="button" className="btn" onClick={pb.replay} disabled={total === 0}>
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

import { ptBR } from '../i18n/pt-BR.ts';

interface Props {
  /** The single big button: next turn, or what comes after the last one. */
  label: string;
  testId: string;
  onPrimary: () => void;
  shown: number;
  turning: boolean;
  onPrev: () => void;
  onAgain: () => void;
}

/** Same place on every screen, so a young child always knows where to tap. */
export function StepControls(p: Props) {
  const c = ptBR.controls;
  return (
    <div className="step-controls" role="group" aria-label={c.group}>
      <button type="button" className="btn btn-primary" data-testid={p.testId} aria-disabled={p.turning} onClick={p.onPrimary}>
        {p.label}
      </button>
      <div className="controls-row">
        <button type="button" className="btn" data-testid="control-prev" disabled={p.shown === 0} aria-disabled={p.turning || p.shown === 0} onClick={p.onPrev}>
          <span aria-hidden="true">◀</span> {c.prev}
        </button>
        <button type="button" className="btn" data-testid="control-again" disabled={p.shown === 0} aria-disabled={p.turning || p.shown === 0} onClick={p.onAgain}>
          <span aria-hidden="true">↺</span> {c.again}
        </button>
      </div>
    </div>
  );
}

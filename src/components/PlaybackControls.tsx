import type { ReactNode } from 'react';
import type { Speed } from '../scene';
import { ptBR } from '../i18n/pt-BR.ts';

const SPEEDS: readonly Speed[] = [0.5, 1, 1.5];

interface Props {
  playing: boolean;
  position: number;
  total: number;
  speed: Speed;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
  onSpeed: (s: Speed) => void;
  /** Shown only when the stage has ended: the single primary action (next step, finish, ready). */
  slot?: ReactNode;
  /** Hides the speed picker (used where space is tight). */
  hideSpeed?: boolean;
}

function PlayIcon() {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 1.5 14 8 3 14.5z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="2.5" y="1.5" width="4" height="13" rx="1" fill="currentColor" />
      <rect x="9.5" y="1.5" width="4" height="13" rx="1" fill="currentColor" />
    </svg>
  );
}

export function PlaybackControls(p: Props) {
  const c = ptBR.controls;
  const stageEnded = Boolean(p.slot);
  const playLabel = p.playing ? c.pause : stageEnded ? c.again : p.position === 0 ? c.play : c.resume;
  return (
    <div className={`controls${stageEnded ? ' controls-done' : ''}`} role="group" aria-label={c.group}>
      {/* When the stage ends the slot becomes the single primary and Play moves to a quiet secondary cell. */}
      {stageEnded && <div className="primary-slot">{p.slot}</div>}
      <button
        type="button"
        className={`btn btn-play${stageEnded ? '' : ' btn-accent'}`}
        data-testid="control-play"
        onClick={p.onToggle}
        disabled={p.total === 0}
      >
        {stageEnded ? <span aria-hidden="true">↺</span> : p.playing ? <PauseIcon /> : <PlayIcon />} {playLabel}
      </button>
      <button type="button" className="btn btn-nav btn-prev" data-testid="control-prev" onClick={p.onPrev} disabled={p.position === 0}>
        <span aria-hidden="true">◀</span> {c.prev}
      </button>
      <button type="button" className="btn btn-nav btn-next" data-testid="control-next" onClick={p.onNext} disabled={p.position >= p.total}>
        {c.next} <span aria-hidden="true">▶</span>
      </button>
      {!stageEnded && (
        <button type="button" className="btn btn-nav" data-testid="control-replay" onClick={p.onReplay} disabled={p.total === 0}>
          <span aria-hidden="true">↺</span> {c.replay}
        </button>
      )}
      {!p.hideSpeed && (
        <div className="speed" role="group" aria-label={c.speed}>
          <span className="speed-label">{c.speed}</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              className="btn btn-small"
              aria-pressed={p.speed === s}
              data-testid={`speed-${s}`}
              onClick={() => p.onSpeed(s)}
            >
              {c.speedOption(s)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

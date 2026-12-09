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
  /** Reserved area between the main buttons and the speed picker (e.g. the next-stage button). */
  slot?: ReactNode;
}

export function PlaybackControls(p: Props) {
  const c = ptBR.controls;
  const playLabel = p.playing ? c.pause : p.position === 0 ? c.play : c.resume;
  return (
    <div className="controls" role="group" aria-label={c.group}>
      <button type="button" className="btn btn-accent btn-play" data-testid="control-play" onClick={p.onToggle} disabled={p.total === 0}>
        <span aria-hidden="true">{p.playing ? '⏸' : '▶'}</span> {playLabel}
      </button>
      <div className="controls-nav">
        <button type="button" className="btn" data-testid="control-prev" onClick={p.onPrev} disabled={p.position === 0}>
          <span aria-hidden="true">◀</span> {c.prev}
        </button>
        <button type="button" className="btn" data-testid="control-next" onClick={p.onNext} disabled={p.position >= p.total}>
          {c.next} <span aria-hidden="true">▶</span>
        </button>
        <button type="button" className="btn" data-testid="control-replay" onClick={p.onReplay} disabled={p.total === 0}>
          <span aria-hidden="true">↺</span> {c.replay}
        </button>
      </div>
      {p.slot !== undefined && <div className="next-slot">{p.slot}</div>}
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
    </div>
  );
}

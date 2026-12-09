import { invertMove, type Move } from '../cube';

export interface PlaybackStep {
  /** Move to animate (already inverted for backward steps). */
  move: Move;
  direction: 1 | -1;
  /** Position once the step is committed. */
  nextPosition: number;
}

/** Next single step from `position` toward `target`, or null when settled. Forward applies moves[i]; backward applies invertMove(moves[i-1]). */
export function nextStep(position: number, target: number, moves: readonly Move[]): PlaybackStep | null {
  const clampedTarget = Math.max(0, Math.min(moves.length, target));
  if (position < clampedTarget) {
    return { move: moves[position], direction: 1, nextPosition: position + 1 };
  }
  if (position > clampedTarget) {
    return { move: invertMove(moves[position - 1]), direction: -1, nextPosition: position - 1 };
  }
  return null;
}

/** Slight ease-in-out with a gentle settle, t in 0..1. */
export function easeTurn(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/** Seconds for one turn at speed 1. */
export function turnDuration(half: boolean, reducedMotion: boolean, speed: number): number {
  const base = half ? 0.62 : 0.42;
  return (reducedMotion ? base * 1.8 : base) / speed;
}

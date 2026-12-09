import type { CubeState, Move } from '../cube';

export type Speed = 0.5 | 1 | 1.5;
export type CubeMood = 'idle' | 'spin' | 'celebrate';

/**
 * Contract between the UI (owns playback state) and the 3D scene (owns animation).
 * The scene animates from the currently shown position to `position`, one quarter-turn
 * (or half-turn for X2, as two quarter-turns) at a time, and calls `onPositionReached`
 * each time it has committed a move (forward or backward) so the UI can advance.
 */
export interface CubeCanvasProps {
  /** Cube state at the start of the current move list (position 0). */
  baseState: CubeState;
  /** Moves to play, e.g. one stage or a scramble. */
  moves: readonly Move[];
  /** Target number of applied moves, 0..moves.length. */
  position: number;
  speed: Speed;
  reducedMotion: boolean;
  colorBlind: boolean;
  mood: CubeMood;
  /** Highlight the layer and show the curved arrow for the next move (position < moves.length). */
  showNextMove: boolean;
  /** Increment to re-center the camera ("Centralizar"). */
  resetCameraSignal: number;
  /** Called after each committed move with the new settled position. */
  onPositionReached: (position: number) => void;
}

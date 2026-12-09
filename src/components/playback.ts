import { useCallback, useMemo, useReducer } from 'react';
import type { Speed } from '../scene';

export interface PlaybackState {
  stageIndex: number;
  position: number;
  playing: boolean;
  speed: Speed;
}

export type PlaybackAction =
  | { type: 'play'; total: number }
  | { type: 'pause' }
  | { type: 'toggle'; total: number }
  | { type: 'next'; total: number }
  | { type: 'prev' }
  | { type: 'replay'; total: number }
  | { type: 'setSpeed'; speed: Speed }
  | { type: 'setStage'; stageIndex: number }
  | { type: 'reached'; position: number; total: number };

export function initialPlayback(stageIndex = 0, speed: Speed = 1): PlaybackState {
  return { stageIndex, position: 0, playing: false, speed };
}

/** Starts (or restarts from the beginning) playback; the first move is requested immediately. */
function start(state: PlaybackState, total: number, fromBeginning: boolean): PlaybackState {
  if (total === 0) return { ...state, position: 0, playing: false };
  if (fromBeginning || state.position >= total) {
    // From position 0 the scene reports nothing, so request the first move directly;
    // otherwise rewind to 0 and let the scene's report at 0 start the sequence.
    return { ...state, position: state.position === 0 ? 1 : 0, playing: true };
  }
  return { ...state, position: state.position + 1, playing: true };
}

export function playbackReducer(state: PlaybackState, action: PlaybackAction): PlaybackState {
  switch (action.type) {
    case 'play':
      return state.playing ? state : start(state, action.total, false);
    case 'pause':
      return state.playing ? { ...state, playing: false } : state;
    case 'toggle':
      return state.playing ? { ...state, playing: false } : start(state, action.total, false);
    case 'next':
      return { ...state, playing: false, position: Math.min(state.position + 1, action.total) };
    case 'prev':
      return { ...state, playing: false, position: Math.max(state.position - 1, 0) };
    case 'replay':
      return start(state, action.total, true);
    case 'setSpeed':
      return { ...state, speed: action.speed };
    case 'setStage':
      return initialPlayback(action.stageIndex, state.speed);
    case 'reached': {
      if (!state.playing) return state;
      // Ignore reports from intermediate positions (e.g. while rewinding).
      if (action.position < state.position) return state;
      if (action.position >= action.total) return { ...state, position: action.total, playing: false };
      return { ...state, position: action.position + 1 };
    }
  }
}

export function usePlayback(total: number, stageIndex = 0, speed: Speed = 1) {
  const [state, dispatch] = useReducer(playbackReducer, undefined, () => initialPlayback(stageIndex, speed));
  const actions = useMemo(
    () => ({
      play: () => dispatch({ type: 'play', total }),
      pause: () => dispatch({ type: 'pause' }),
      toggle: () => dispatch({ type: 'toggle', total }),
      next: () => dispatch({ type: 'next', total }),
      prev: () => dispatch({ type: 'prev' }),
      replay: () => dispatch({ type: 'replay', total }),
      setSpeed: (s: Speed) => dispatch({ type: 'setSpeed', speed: s }),
    }),
    [total],
  );
  const onPositionReached = useCallback(
    (position: number) => dispatch({ type: 'reached', position, total }),
    [total],
  );
  return { state, ...actions, onPositionReached };
}

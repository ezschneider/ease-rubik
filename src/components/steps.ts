import { useCallback, useRef, useState } from 'react';

/**
 * One-turn-at-a-time navigation: nothing plays by itself, so the child can copy each turn.
 * `onReached` must receive the scene's reports; taps are ignored while the cube is still turning.
 */
export function useSteps(total: number) {
  const [position, setPosition] = useState(0);
  // Where the cube has actually stopped.
  const [reached, setReached] = useState(0);
  // Set while "Ver de novo" undoes the current turn so it can be shown again.
  const [replaying, setReplaying] = useState(false);
  const replayTo = useRef<number | null>(null);
  const turning = replaying || reached !== position;

  const onReached = useCallback((at: number) => {
    setReached(at);
    const target = replayTo.current;
    if (target !== null && at === target - 1) {
      replayTo.current = null;
      setReplaying(false);
      setPosition(target);
    }
  }, []);

  return {
    position,
    /** The turn on screen, unchanged while it is being shown again. */
    shown: replaying ? position + 1 : position,
    turning,
    onReached,
    next: () => {
      if (!turning) setPosition(Math.min(position + 1, total));
    },
    prev: () => {
      if (!turning) setPosition(Math.max(position - 1, 0));
    },
    again: () => {
      if (turning || position === 0) return;
      replayTo.current = position;
      setReplaying(true);
      setPosition(position - 1);
    },
    /** Back to the first turn. The caller must remount the cube so it snaps instead of rewinding. */
    reset: () => {
      replayTo.current = null;
      setReplaying(false);
      setPosition(0);
      setReached(0);
    },
  };
}

import { useEffect, useRef } from 'react';

export interface Shortcuts {
  toggle?: () => void;
  prev?: () => void;
  next?: () => void;
  confirm?: () => void;
}

const NATIVE_ACTIVATION = 'button, a, summary, input, select, textarea';

/** Space = play/pause, arrows = previous/next move, Enter = next step. */
export function useShortcuts(shortcuts: Shortcuts): void {
  const ref = useRef(shortcuts);
  useEffect(() => {
    ref.current = shortcuts;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target instanceof Element ? e.target : null;
      const onNative = target?.closest(NATIVE_ACTIVATION) != null;
      const s = ref.current;
      if (e.key === ' ' && !onNative && s.toggle) {
        e.preventDefault();
        s.toggle();
      } else if (e.key === 'ArrowLeft' && s.prev) {
        e.preventDefault();
        s.prev();
      } else if (e.key === 'ArrowRight' && s.next) {
        e.preventDefault();
        s.next();
      } else if (e.key === 'Enter' && !onNative && s.confirm) {
        e.preventDefault();
        s.confirm();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

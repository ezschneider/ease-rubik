const KEY = 'ease-rubik:session';

export interface SavedSession {
  seed: number;
  stageIndex: number;
}

export function loadSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SavedSession>;
    if (typeof data.seed === 'number' && typeof data.stageIndex === 'number') {
      return { seed: data.seed, stageIndex: data.stageIndex };
    }
  } catch {
    // Storage unavailable or corrupt: behave as if nothing was saved.
  }
  return null;
}

export function saveSession(session: SavedSession): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // Ignore (private mode, quota).
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Ignore.
  }
}

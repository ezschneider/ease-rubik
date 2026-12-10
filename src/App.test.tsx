import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CubeCanvasProps } from './scene/types.ts';

// Fake scene: instantly "settles" at the requested position, like the real one would after animating.
vi.mock('./scene', () => ({
  CubeCanvas: (props: CubeCanvasProps) => {
    const { position, onPositionReached } = props;
    useEffect(() => {
      const t = setTimeout(() => onPositionReached(position), 0);
      return () => clearTimeout(t);
    }, [position, onPositionReached]);
    return <div data-testid="cube-canvas" data-position={position} data-mood={props.mood} />;
  },
}));

import App from './App.tsx';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(Math, 'random').mockReturnValue(0.37);
});
afterEach(() => {
  vi.restoreAllMocks();
});

async function toStepOne() {
  fireEvent.click(screen.getByTestId('home-start'));
  fireEvent.click(screen.getByTestId('setup-scramble'));
  const ready = await screen.findByTestId('setup-ready', undefined, { timeout: 4000 });
  fireEvent.click(ready);
}

describe('flow', () => {
  it('Home -> Setup -> Step 1', async () => {
    render(<App />);
    expect(screen.getByText('Pegue seu cubo e vamos juntos!')).toBeTruthy();
    expect(screen.getByTestId('cube-canvas').getAttribute('data-mood')).toBe('spin');
    await toStepOne();
    expect(screen.getByTestId('step-title').textContent).toBe('A margarida');
    expect(screen.getByText('Passo 1 de 8')).toBeTruthy();
    expect(document.title).toBe('A margarida - ease-rubik');
    expect(document.activeElement).toBe(screen.getByTestId('step-title'));
    expect(screen.getByRole('img', { name: 'Cubo mágico em 3D' })).toBeTruthy();
    expect(screen.queryByTestId('step-next-stage')).toBeNull();
  });

  it('shows resume on Home when a session was saved', async () => {
    const { unmount } = render(<App />);
    await toStepOne();
    unmount();
    render(<App />);
    fireEvent.click(screen.getByTestId('home-resume'));
    expect(screen.getByTestId('step-title').textContent).toBe('A margarida');
  });

  it('supports keyboard shortcuts and reveals the next-step button at the end', async () => {
    render(<App />);
    await toStepOne();
    expect(screen.getByTestId('move-text').textContent).toContain('Aperte');

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByTestId('move-text').textContent).toMatch(/^Gire a face/);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByTestId('move-text').textContent).toContain('Aperte');

    fireEvent.keyDown(window, { key: ' ' });
    await waitFor(() => expect(screen.getByTestId('step-next-stage')).toBeTruthy(), { timeout: 4000 });
    await act(async () => {});
    // Stage ended: Play is demoted to a secondary "Repetir", the next-step button is the primary.
    expect(screen.getByTestId('control-play').className).not.toContain('btn-accent');
    expect(screen.getByTestId('control-play').textContent).toContain('Repetir');
    expect(screen.getByTestId('step-next-stage').className).toContain('btn-primary');
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByTestId('step-title').textContent).toBe('A cruz branca');
  });
});

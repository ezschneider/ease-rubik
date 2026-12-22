import { useEffect } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
  await scrambleAll();
  fireEvent.click(screen.getByTestId('setup-ready'));
}

const settled = (testId: string) =>
  waitFor(() => expect(screen.getByTestId(testId).getAttribute('aria-disabled')).toBe('false'));

/** Taps through the scramble, one turn at a time. */
async function scrambleAll() {
  fireEvent.click(screen.getByTestId('setup-scramble'));
  for (let i = 1; i < 22; i++) {
    await settled('control-next');
    fireEvent.click(screen.getByTestId('control-next'));
  }
  await settled('setup-ready');
}

describe('flow', () => {
  it('scrambles one turn per tap and can show a turn again', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('home-start'));
    const position = () => screen.getByTestId('cube-canvas').getAttribute('data-position');

    fireEvent.click(screen.getByTestId('setup-scramble'));
    await settled('control-next');
    expect(position()).toBe('1');
    // A second tap while the cube is still turning is ignored.
    fireEvent.click(screen.getByTestId('control-next'));
    fireEvent.click(screen.getByTestId('control-next'));
    expect(position()).toBe('2');
    await settled('control-next');

    const words = screen.getByTestId('move-text').textContent;
    fireEvent.click(screen.getByTestId('control-again'));
    expect(position()).toBe('1');
    expect(screen.getByTestId('move-text').textContent).toBe(words);
    await settled('control-again');
    expect(position()).toBe('2');

    fireEvent.click(screen.getByTestId('control-prev'));
    expect(position()).toBe('1');
  });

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

    await settled('control-next');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByTestId('move-text').textContent).toMatch(/^Gire o lado/);
    await settled('control-next');
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByTestId('move-text').textContent).toContain('Aperte');

    // Nothing plays by itself: one tap per turn until the next-stage button shows up.
    while (!screen.queryByTestId('step-next-stage')) {
      await settled('control-next');
      fireEvent.click(screen.getByTestId('control-next'));
    }
    expect(screen.getByTestId('step-next-stage').className).toContain('btn-primary');
    await settled('step-next-stage');
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByTestId('step-title').textContent).toBe('A cruz branca');
  });
});

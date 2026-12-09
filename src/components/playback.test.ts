import { describe, expect, it } from 'vitest';
import { initialPlayback, playbackReducer, type PlaybackState } from './playback.ts';

const run = (s: PlaybackState, ...actions: Parameters<typeof playbackReducer>[1][]) =>
  actions.reduce(playbackReducer, s);

describe('playbackReducer', () => {
  it('starts paused at position 0', () => {
    expect(initialPlayback(2)).toEqual({ stageIndex: 2, position: 0, playing: false, speed: 1 });
  });

  it('play requests the first move', () => {
    const s = run(initialPlayback(), { type: 'play', total: 3 });
    expect(s).toMatchObject({ position: 1, playing: true });
  });

  it('advances one move each time the scene reports and stops at the end', () => {
    let s = run(initialPlayback(), { type: 'play', total: 3 });
    s = run(s, { type: 'reached', position: 1, total: 3 });
    expect(s.position).toBe(2);
    s = run(s, { type: 'reached', position: 2, total: 3 });
    expect(s.position).toBe(3);
    s = run(s, { type: 'reached', position: 3, total: 3 });
    expect(s).toMatchObject({ position: 3, playing: false });
  });

  it('ignores scene reports while paused', () => {
    const s = run(initialPlayback(), { type: 'next', total: 3 }, { type: 'reached', position: 1, total: 3 });
    expect(s).toMatchObject({ position: 1, playing: false });
  });

  it('ignores reports from positions behind the target', () => {
    let s = run(initialPlayback(), { type: 'play', total: 5 }, { type: 'reached', position: 1, total: 5 });
    s = run(s, { type: 'reached', position: 1, total: 5 });
    expect(s.position).toBe(2);
  });

  it('pause and resume continue from the current position', () => {
    let s = run(initialPlayback(), { type: 'play', total: 5 }, { type: 'reached', position: 1, total: 5 });
    s = run(s, { type: 'pause' });
    expect(s).toMatchObject({ position: 2, playing: false });
    s = run(s, { type: 'toggle', total: 5 });
    expect(s).toMatchObject({ position: 3, playing: true });
  });

  it('stepping pauses and clamps to the valid range', () => {
    let s = run(initialPlayback(), { type: 'play', total: 2 }, { type: 'next', total: 2 }, { type: 'next', total: 2 });
    expect(s).toMatchObject({ position: 2, playing: false });
    s = run(s, { type: 'prev' }, { type: 'prev' }, { type: 'prev' });
    expect(s.position).toBe(0);
  });

  it('replay rewinds to 0 and keeps playing', () => {
    const atEnd = run(initialPlayback(), { type: 'next', total: 3 }, { type: 'next', total: 3 }, { type: 'next', total: 3 });
    let s = run(atEnd, { type: 'replay', total: 3 });
    expect(s).toMatchObject({ position: 0, playing: true });
    s = run(s, { type: 'reached', position: 0, total: 3 });
    expect(s.position).toBe(1);
  });

  it('replay from position 0 requests the first move directly', () => {
    expect(run(initialPlayback(), { type: 'replay', total: 3 })).toMatchObject({ position: 1, playing: true });
  });

  it('play at the end behaves like replay', () => {
    const atEnd = run(initialPlayback(), { type: 'next', total: 1 });
    expect(run(atEnd, { type: 'play', total: 1 })).toMatchObject({ position: 0, playing: true });
  });

  it('does nothing to play for an empty move list', () => {
    expect(run(initialPlayback(), { type: 'play', total: 0 })).toMatchObject({ position: 0, playing: false });
  });

  it('keeps the speed when the stage changes', () => {
    const s = run(initialPlayback(), { type: 'setSpeed', speed: 1.5 }, { type: 'setStage', stageIndex: 3 });
    expect(s).toEqual({ stageIndex: 3, position: 0, playing: false, speed: 1.5 });
  });
});

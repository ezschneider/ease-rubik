import type { CubeColor } from '../cube';

export interface ScenePalette {
  /** Sticker colors by cube color. */
  stickers: Readonly<Record<CubeColor, string>>;
  /** Near-black cubie body. */
  body: string;
  /** Outline and arrow ink. */
  outline: string;
  /** World-space outline thickness for the cubies. */
  outlineThickness: number;
  /** Glow shell around the layer of the next move. */
  glow: string;
  /** Curved arrow fill. */
  arrow: string;
}

/** The single (candy) palette. Yellow is slightly deeper so it separates from the pale cube-area tint. */
export const PALETTE: ScenePalette = {
  stickers: {
    yellow: '#ffc928',
    white: '#fff7ec',
    green: '#4cd38a',
    blue: '#4da3ff',
    orange: '#ff9a3c',
    red: '#ff5a6e',
  },
  body: '#2a2238',
  outline: '#241733',
  outlineThickness: 0.085,
  glow: '#fff36b',
  arrow: '#ff5ac8',
};

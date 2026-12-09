import type { CubeColor } from '../cube';

export type SceneTheme = 'candy' | 'storybook' | 'bold';

export interface ScenePalette {
  /** Sticker colors by cube color. */
  stickers: Readonly<Record<CubeColor, string>>;
  /** Near-black cubie body. */
  body: string;
  /** Outline and symbol ink. */
  outline: string;
  /** World-space outline thickness for the cubies. */
  outlineThickness: number;
  /** Glow shell around the layer of the next move. */
  glow: string;
  /** Curved arrow fill. */
  arrow: string;
}

export const PALETTES: Readonly<Record<SceneTheme, ScenePalette>> = {
  candy: {
    stickers: {
      yellow: '#ffd93b',
      white: '#fff7ec',
      green: '#4cd38a',
      blue: '#4da3ff',
      orange: '#ff9a3c',
      red: '#ff5a6e',
    },
    body: '#2a2238',
    outline: '#241733',
    outlineThickness: 0.07,
    glow: '#fff36b',
    arrow: '#ff5ac8',
  },
  storybook: {
    stickers: {
      yellow: '#f2c94c',
      white: '#f6efe0',
      green: '#5ba55b',
      blue: '#4a86c5',
      orange: '#e8873a',
      red: '#d9534f',
    },
    body: '#3a2e2a',
    outline: '#33241c',
    outlineThickness: 0.05,
    glow: '#fff0a0',
    arrow: '#9b5de5',
  },
  bold: {
    stickers: {
      yellow: '#ffe600',
      white: '#ffffff',
      green: '#00b84a',
      blue: '#0a5cff',
      orange: '#ff7a00',
      red: '#e8112d',
    },
    body: '#111111',
    outline: '#000000',
    outlineThickness: 0.1,
    glow: '#ffffff',
    arrow: '#00e0ff',
  },
};

export const DEFAULT_THEME: SceneTheme = 'candy';

/** Distinct simple symbol per sticker color (color-blind mode). */
export type SymbolKind = 'circle' | 'triangle' | 'square' | 'star' | 'diamond' | 'plus';
export const COLOR_SYMBOLS: Readonly<Record<CubeColor, SymbolKind>> = {
  white: 'circle',
  yellow: 'plus',
  red: 'triangle',
  orange: 'diamond',
  blue: 'square',
  green: 'star',
};

import {
  CanvasTexture,
  DataTexture,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  type Texture,
} from 'three';
import type { CubeColor } from '../cube';
import { COLOR_SYMBOLS, type ScenePalette, type SymbolKind } from './palette';

/** Distance between neighbouring cubie centers (cubie size is 1, the gap shows the dark body). */
export const SPACING = 1.04;
/** Half size of the whole cube including gaps. */
export const CUBE_HALF = SPACING + 0.5;
export const TILE_SIZE = 0.74;
export const TILE_OFFSET = 0.508;

const COLORS: readonly CubeColor[] = ['white', 'yellow', 'red', 'orange', 'blue', 'green'];

/** Hard 3-step toon ramp (dark / mid / light), nearest filtered. */
export function createGradientMap(): DataTexture {
  const tex = new DataTexture(new Uint8Array([115, 191, 255]), 3, 1, RedFormat);
  tex.minFilter = NearestFilter;
  tex.magFilter = NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** Flat rounded-rectangle tile (normalized UVs so symbol textures fit). */
export function createTileGeometry(size = TILE_SIZE, radius = 0.16): ShapeGeometry {
  const h = size / 2;
  const r = radius;
  const s = new Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  const geo = new ShapeGeometry(s, 6);
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / size + 0.5, pos.getY(i) / size + 0.5);
  uv.needsUpdate = true;
  return geo;
}

function drawSymbol(ctx: CanvasRenderingContext2D, kind: SymbolKind, c: number, r: number): void {
  ctx.beginPath();
  switch (kind) {
    case 'circle':
      ctx.arc(c, c, r, 0, Math.PI * 2);
      break;
    case 'square':
      ctx.rect(c - r * 0.85, c - r * 0.85, r * 1.7, r * 1.7);
      break;
    case 'diamond':
      ctx.moveTo(c, c - r * 1.1);
      ctx.lineTo(c + r * 1.1, c);
      ctx.lineTo(c, c + r * 1.1);
      ctx.lineTo(c - r * 1.1, c);
      ctx.closePath();
      break;
    case 'triangle':
      ctx.moveTo(c, c - r * 1.05);
      ctx.lineTo(c + r * 1.05, c + r * 0.8);
      ctx.lineTo(c - r * 1.05, c + r * 0.8);
      ctx.closePath();
      break;
    case 'star':
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.48;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const x = c + Math.cos(a) * rad;
        const y = c + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    case 'plus': {
      const t = r * 0.42;
      ctx.rect(c - t, c - r, t * 2, r * 2);
      ctx.rect(c - r, c - t, r * 2, t * 2);
      break;
    }
  }
  ctx.fill();
}

/** Canvas texture: sticker color + dark symbol. Null when no 2D canvas is available (tests). */
function createSymbolTexture(fill: string, ink: string, kind: SymbolKind): Texture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.82;
  drawSymbol(ctx, kind, 64, 30);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export interface StickerMaterials {
  byColor: Readonly<Record<CubeColor, MeshToonMaterial>>;
  dispose: () => void;
}

export function createStickerMaterials(
  palette: ScenePalette,
  colorBlind: boolean,
  gradientMap: Texture,
): StickerMaterials {
  const textures: Texture[] = [];
  const byColor = {} as Record<CubeColor, MeshToonMaterial>;
  for (const color of COLORS) {
    const fill = palette.stickers[color];
    const tex = colorBlind ? createSymbolTexture(fill, palette.outline, COLOR_SYMBOLS[color]) : null;
    if (tex) textures.push(tex);
    byColor[color] = new MeshToonMaterial({
      color: tex ? '#ffffff' : fill,
      map: tex,
      gradientMap,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  }
  return {
    byColor,
    dispose: () => {
      for (const m of Object.values(byColor)) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

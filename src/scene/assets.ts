import { DataTexture, MeshToonMaterial, NearestFilter, RedFormat, Shape, ShapeGeometry, type Texture } from 'three';
import type { CubeColor } from '../cube';
import type { ScenePalette } from './palette';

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

/** Flat rounded-rectangle tile. */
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
  return new ShapeGeometry(s, 6);
}

export interface StickerMaterials {
  byColor: Readonly<Record<CubeColor, MeshToonMaterial>>;
  dispose: () => void;
}

export function createStickerMaterials(palette: ScenePalette, gradientMap: Texture): StickerMaterials {
  const byColor = {} as Record<CubeColor, MeshToonMaterial>;
  for (const color of COLORS) {
    byColor[color] = new MeshToonMaterial({
      color: palette.stickers[color],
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
    },
  };
}

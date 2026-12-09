import { memo } from 'react';
import { Outlines, RoundedBox } from '@react-three/drei';
import type { BufferGeometry, Material } from 'three';
import type { Face } from '../cube';
import { SPACING, TILE_OFFSET } from './assets';
import { FACE_NORMALS, exposedFaces, stickerSlot, type Vec3 } from './mapping';
import type { TurnController } from './controller';

/** Euler rotation turning a +z-facing flat tile toward each face. */
const FACE_ROTATION: Readonly<Record<Face, [number, number, number]>> = {
  F: [0, 0, 0],
  B: [0, Math.PI, 0],
  R: [0, Math.PI / 2, 0],
  L: [0, -Math.PI / 2, 0],
  U: [-Math.PI / 2, 0, 0],
  D: [Math.PI / 2, 0, 0],
};

interface Props {
  index: number;
  pos: Vec3;
  controller: TurnController;
  bodyMaterial: Material;
  tileGeometry: BufferGeometry;
  glowGeometry: BufferGeometry;
  glowMaterial: Material;
  glowScale: number;
  outlineColor: string;
  outlineThickness: number;
  glow: boolean;
}

/** One of the 27 cubies: dark rounded body + outline + inset sticker tiles (colors are painted by the controller). */
export const Cubie = memo(function Cubie({
  index,
  pos,
  controller,
  bodyMaterial,
  tileGeometry,
  glowGeometry,
  glowMaterial,
  glowScale,
  outlineColor,
  outlineThickness,
  glow,
}: Props) {
  return (
    <group ref={(o) => controller.registerCubie(index, o)} position={[pos[0] * SPACING, pos[1] * SPACING, pos[2] * SPACING]}>
      <RoundedBox args={[1, 1, 1]} radius={0.12} smoothness={4} material={bodyMaterial}>
        <Outlines thickness={outlineThickness} color={outlineColor} />
      </RoundedBox>
      {exposedFaces(pos).map((face) => {
        const n = FACE_NORMALS[face];
        return (
          <mesh
            key={face}
            ref={(m) => controller.registerSticker(stickerSlot(pos, face), m)}
            geometry={tileGeometry}
            position={[n[0] * TILE_OFFSET, n[1] * TILE_OFFSET, n[2] * TILE_OFFSET]}
            rotation={FACE_ROTATION[face]}
          />
        );
      })}
      {glow && <mesh geometry={glowGeometry} material={glowMaterial} scale={glowScale} />}
    </group>
  );
});

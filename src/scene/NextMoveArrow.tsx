import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConeGeometry, MeshBasicMaterial, MeshToonMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3, type Group, type Texture } from 'three';
import type { Move } from '../cube';
import type { ScenePalette } from './palette';
import { CUBE_HALF } from './assets';
import { FACE_NORMALS, turnSpec } from './mapping';

const R = 1.05;
const ARC = 4.2;
const TUBE = 0.12;
const OUTLINE = 0.07;
const START = Math.PI / 2 - ARC / 2;
const Z = new Vector3(0, 0, 1);

interface ArrowGeometry {
  torus: TorusGeometry;
  torusOutline: TorusGeometry;
  cone: ConeGeometry;
  coneOutline: ConeGeometry;
  cap: SphereGeometry;
  capOutline: SphereGeometry;
}

let cached: ArrowGeometry | null = null;
/** Geometry is tiny and shared by every arrow instance, so it lives for the whole session. */
function arrowGeometry(): ArrowGeometry {
  cached ??= {
    torus: new TorusGeometry(R, TUBE, 12, 40, ARC),
    torusOutline: new TorusGeometry(R, TUBE + OUTLINE, 12, 40, ARC),
    cone: new ConeGeometry(0.3, 0.55, 16),
    coneOutline: new ConeGeometry(0.3 + OUTLINE * 1.3, 0.55 + OUTLINE * 2, 16),
    cap: new SphereGeometry(TUBE, 12, 8),
    capOutline: new SphereGeometry(TUBE + OUTLINE, 12, 8),
  };
  return cached;
}

interface Props {
  move: Move;
  palette: ScenePalette;
  gradientMap: Texture;
  reducedMotion: boolean;
}

/** Big cartoon curved arrow hovering over the face of `move`, in the move's turn direction. */
export function NextMoveArrow({ move, palette, gradientMap, reducedMotion }: Props) {
  const spec = turnSpec(move);
  const g = arrowGeometry();
  const bob = useRef<Group>(null);

  const fill = useMemo(
    () => new MeshToonMaterial({ color: palette.arrow, gradientMap, depthTest: false }),
    [palette.arrow, gradientMap],
  );
  const ink = useMemo(() => new MeshBasicMaterial({ color: palette.outline, depthTest: false }), [palette.outline]);
  useEffect(
    () => () => {
      fill.dispose();
      ink.dispose();
    },
    [fill, ink],
  );

  const n = FACE_NORMALS[spec.face];
  const quaternion = useMemo(() => new Quaternion().setFromUnitVectors(Z, new Vector3(n[0], n[1], n[2])), [n]);
  const distance = CUBE_HALF + 0.55;

  useFrame((s) => {
    const group = bob.current;
    if (!group) return;
    const k = reducedMotion ? 0 : Math.sin(s.clock.elapsedTime * 4);
    group.position.z = k * 0.07;
    group.scale.setScalar(1 + k * 0.035);
  });

  // Angles (along the arc) of the arrow heads; X2 gets two heads.
  const heads = spec.half ? [ARC / 2, ARC] : [ARC];

  return (
    <group quaternion={quaternion} position={[n[0] * distance, n[1] * distance, n[2] * distance]}>
      <group ref={bob}>
        {/* Counter-clockwise seen from +z by default; flip around Y for clockwise. */}
        <group rotation={[0, spec.clockwise ? Math.PI : 0, 0]}>
          <group rotation={[0, 0, START]}>
            <mesh geometry={g.torusOutline} material={ink} renderOrder={20} />
            <mesh geometry={g.capOutline} material={ink} renderOrder={20} position={[R, 0, 0]} />
            {heads.map((a) => (
              <mesh
                key={`o${a}`}
                geometry={g.coneOutline}
                material={ink}
                renderOrder={20}
                position={[R * Math.cos(a), R * Math.sin(a), 0]}
                rotation={[0, 0, a]}
              />
            ))}
            <mesh geometry={g.torus} material={fill} renderOrder={21} />
            <mesh geometry={g.cap} material={fill} renderOrder={21} position={[R, 0, 0]} />
            {heads.map((a) => (
              <mesh
                key={`f${a}`}
                geometry={g.cone}
                material={fill}
                renderOrder={21}
                position={[R * Math.cos(a), R * Math.sin(a), 0]}
                rotation={[0, 0, a]}
              />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

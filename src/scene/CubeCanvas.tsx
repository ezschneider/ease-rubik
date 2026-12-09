import { useEffect, useLayoutEffect, useMemo, useRef, type ElementRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import {
  AZIMUTH_RANGE,
  CAMERA_FOV,
  HOME_AZIMUTH,
  MAX_POLAR,
  MIN_POLAR,
  fitDistance,
  homePosition,
} from './camera';
import { CubeScene } from './CubeScene';
import { DEFAULT_THEME, PALETTES, type SceneTheme } from './palette';
import type { CubeCanvasProps } from './types';

export interface CubeCanvasThemeProps {
  /** Visual preset (palette + outline thickness). Defaults to 'candy'. */
  theme?: SceneTheme;
}

/** Fixed 3/4 camera with limited orbit; re-centers smoothly when `resetSignal` changes. */
function CameraRig({ resetSignal }: { resetSignal: number }) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const distance = useMemo(() => fitDistance(aspect), [aspect]);
  const controls = useRef<ElementRef<typeof OrbitControls>>(null);
  const resetting = useRef(false);
  const lastSignal = useRef(resetSignal);
  const home = useMemo(() => new Vector3(), []);

  useLayoutEffect(() => {
    camera.position.setLength(distance);
    controls.current?.update();
  }, [camera, distance]);

  useEffect(() => {
    if (lastSignal.current === resetSignal) return;
    lastSignal.current = resetSignal;
    resetting.current = true;
  }, [resetSignal]);

  useFrame((_, delta) => {
    if (!resetting.current) return;
    const [x, y, z] = homePosition(distance);
    home.set(x, y, z);
    camera.position.lerp(home, 1 - Math.exp(-9 * Math.min(delta, 0.05)));
    camera.position.setLength(distance);
    if (camera.position.distanceTo(home) < 0.01) {
      camera.position.copy(home);
      resetting.current = false;
    }
    controls.current?.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      minDistance={distance}
      maxDistance={distance}
      minPolarAngle={MIN_POLAR}
      maxPolarAngle={MAX_POLAR}
      minAzimuthAngle={HOME_AZIMUTH - AZIMUTH_RANGE}
      maxAzimuthAngle={HOME_AZIMUTH + AZIMUTH_RANGE}
      onStart={() => {
        resetting.current = false;
      }}
    />
  );
}

/** The real 3D cube. Fills its parent; transparent background. */
export function CubeCanvas({ resetCameraSignal, theme = documentTheme(), ...scene }: CubeCanvasProps & CubeCanvasThemeProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      flat
      gl={{ alpha: true, antialias: true }}
      camera={{ fov: CAMERA_FOV, near: 0.1, far: 100, position: homePosition(16) }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
    >
      <CameraRig resetSignal={resetCameraSignal} />
      <ambientLight intensity={1.55} />
      <directionalLight position={[4, 7, 6]} intensity={1.6} />
      <CubeScene {...scene} theme={theme} />
    </Canvas>
  );
}


/** Page-level theme (set on <html data-theme>) used when no `theme` prop is given. */
function documentTheme(): SceneTheme {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  const value = document.documentElement.dataset.theme;
  return value && value in PALETTES ? (value as SceneTheme) : DEFAULT_THEME;
}

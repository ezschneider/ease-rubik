import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, MathUtils, MeshBasicMaterial, MeshToonMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Group } from 'three';
import { createGradientMap, createStickerMaterials, createTileGeometry } from './assets';
import { Cubie } from './Cubie';
import { TurnController, type ControllerStatus } from './controller';
import { CUBIE_POSITIONS, inLayer, turnSpec } from './mapping';
import { NextMoveArrow } from './NextMoveArrow';
import { PALETTES, type SceneTheme } from './palette';
import type { CubeCanvasProps } from './types';

export type CubeSceneProps = Omit<CubeCanvasProps, 'resetCameraSignal'> & { theme: SceneTheme };

const TWO_PI = Math.PI * 2;

export function CubeScene({
  baseState,
  moves,
  position,
  speed,
  reducedMotion,
  colorBlind,
  mood,
  showNextMove,
  onPositionReached,
  theme,
}: CubeSceneProps) {
  const palette = PALETTES[theme];
  const [controller] = useState(() => new TurnController());
  const [status, setStatus] = useState<ControllerStatus>({ position: 0, animating: false });
  const rigRef = useRef<Group>(null);
  const cubeRef = useRef<Group>(null);
  const pivotRef = useRef<Group>(null);
  const loadedOnce = useRef(false);

  const gradientMap = useMemo(() => createGradientMap(), []);
  const tileGeometry = useMemo(() => createTileGeometry(), []);
  const glowGeometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.12), []);
  const bodyMaterial = useMemo(() => new MeshToonMaterial({ color: palette.body, gradientMap }), [palette.body, gradientMap]);
  const glowMaterial = useMemo(() => new MeshBasicMaterial({ color: palette.glow, side: BackSide }), [palette.glow]);
  const stickers = useMemo(() => createStickerMaterials(palette, colorBlind, gradientMap), [palette, colorBlind, gradientMap]);

  useEffect(() => () => gradientMap.dispose(), [gradientMap]);
  useEffect(() => () => tileGeometry.dispose(), [tileGeometry]);
  useEffect(() => () => glowGeometry.dispose(), [glowGeometry]);
  useEffect(() => () => bodyMaterial.dispose(), [bodyMaterial]);
  useEffect(() => () => glowMaterial.dispose(), [glowMaterial]);
  useEffect(() => () => stickers.dispose(), [stickers]);

  useLayoutEffect(() => {
    if (cubeRef.current && pivotRef.current) controller.bind(cubeRef.current, pivotRef.current, setStatus);
  }, [controller]);
  useLayoutEffect(() => {
    controller.setInputs(position, speed, reducedMotion, onPositionReached);
  }, [controller, position, speed, reducedMotion, onPositionReached]);
  useLayoutEffect(() => {
    // Snaps when the move list or base state changed (content-compared, so new array identities are harmless).
    // A snap that lands exactly on the target never animates, so tell the UI (it advances on reports).
    const snappedToTarget = controller.load(baseState, moves, position, !loadedOnce.current);
    if (snappedToTarget) onPositionReached(position);
    loadedOnce.current = true;
  }, [controller, baseState, moves, position, onPositionReached]);
  useLayoutEffect(() => {
    controller.setMaterials(stickers.byColor);
  }, [controller, stickers]);

  useFrame((s, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    controller.update(dt);

    const rig = rigRef.current;
    if (!rig) return;
    const t = s.clock.elapsedTime;
    let y = 0;
    let sy = 1;
    let sxz = 1;
    let rotWiggle = 0;
    let spinning = false;
    if (!reducedMotion) {
      if (mood === 'idle' && !controller.animating) {
        const b = Math.abs(Math.sin(t * 2.2));
        y = 0.07 * b;
        sy = 1 + 0.015 * (b - 0.5);
        sxz = 1 - 0.008 * (b - 0.5);
      } else if (mood === 'celebrate') {
        const b = Math.abs(Math.sin(t * 4.5));
        const squash = Math.pow(1 - b, 4);
        y = 0.5 * b;
        sy = 1 - 0.1 * squash;
        sxz = 1 + 0.05 * squash;
        rotWiggle = 0.22 * Math.sin(t * 2.25);
      } else if (mood === 'spin') {
        spinning = true;
      }
    }
    rig.position.y = MathUtils.damp(rig.position.y, y, 14, dt);
    rig.scale.y = MathUtils.damp(rig.scale.y, sy, 14, dt);
    rig.scale.x = rig.scale.z = MathUtils.damp(rig.scale.x, sxz, 14, dt);
    if (spinning) {
      rig.rotation.y += dt * 0.4;
    } else {
      const home = Math.round(rig.rotation.y / TWO_PI) * TWO_PI;
      rig.rotation.y = MathUtils.damp(rig.rotation.y, home + rotWiggle, 8, dt);
    }
  });

  const nextMove = showNextMove && !status.animating && status.position === position && position < moves.length ? moves[position] : null;
  const nextSpec = useMemo(() => (nextMove ? turnSpec(nextMove) : null), [nextMove]);
  const glowScale = 1 + 2 * (palette.outlineThickness + 0.09);

  return (
    <group ref={rigRef}>
      <group ref={cubeRef}>
        <group ref={pivotRef} />
        {CUBIE_POSITIONS.map((pos, i) => (
          <Cubie
            key={i}
            index={i}
            pos={pos}
            controller={controller}
            bodyMaterial={bodyMaterial}
            tileGeometry={tileGeometry}
            glowGeometry={glowGeometry}
            glowMaterial={glowMaterial}
            glowScale={glowScale}
            outlineColor={palette.outline}
            outlineThickness={palette.outlineThickness}
            glow={nextSpec !== null && inLayer(pos, nextSpec)}
          />
        ))}
      </group>
      {nextMove && (
        <NextMoveArrow move={nextMove} palette={palette} gradientMap={gradientMap} reducedMotion={reducedMotion} />
      )}
    </group>
  );
}

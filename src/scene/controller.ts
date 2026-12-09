import type { Group, Mesh, MeshToonMaterial, Object3D } from 'three';
import { applyMoves, FACES, getFaceColors, type CubeColor, type CubeState, type Move } from '../cube';
import { CUBIE_POSITIONS, inLayer, turnSpec, type TurnSpec } from './mapping';
import { SPACING } from './assets';
import { easeTurn, nextStep, turnDuration, type PlaybackStep } from './playback';

export interface ControllerStatus {
  /** Last committed position. */
  position: number;
  animating: boolean;
}

interface ActiveTurn {
  step: PlaybackStep;
  spec: TurnSpec;
  cubies: Object3D[];
  t: number;
  duration: number;
}

/**
 * Imperative playback core (no React): owns the committed cube state, the layer pivot and
 * the sticker materials. The React component feeds it inputs and calls `update` every frame.
 */
export class TurnController {
  position = 0;
  private state: CubeState | null = null;
  private moves: readonly Move[] = [];
  private key = '';
  private active: ActiveTurn | null = null;

  private target = 0;
  private speed = 1;
  private reducedMotion = false;
  private onReached: (position: number) => void = () => {};
  private onStatus: (status: ControllerStatus) => void = () => {};

  private cubeGroup: Group | null = null;
  private pivot: Group | null = null;
  private readonly cubies: Object3D[] = [];
  private readonly stickers: Mesh[] = [];
  private materials: Readonly<Record<CubeColor, MeshToonMaterial>> | null = null;

  get animating(): boolean {
    return this.active !== null;
  }

  bind(cubeGroup: Group, pivot: Group, onStatus: (s: ControllerStatus) => void): void {
    this.cubeGroup = cubeGroup;
    this.pivot = pivot;
    this.onStatus = onStatus;
  }

  registerCubie(index: number, obj: Object3D | null): void {
    if (obj) this.cubies[index] = obj;
  }

  registerSticker(slot: number, mesh: Mesh | null): void {
    if (mesh) this.stickers[slot] = mesh;
  }

  setInputs(target: number, speed: number, reducedMotion: boolean, onReached: (position: number) => void): void {
    this.target = target;
    this.speed = speed;
    this.reducedMotion = reducedMotion;
    this.onReached = onReached;
  }

  setMaterials(materials: Readonly<Record<CubeColor, MeshToonMaterial>>): void {
    this.materials = materials;
    this.paint();
  }

  /**
   * (Re)load the move list. When the content changed, any running turn is cancelled and the cube
   * snaps (no animation) to the new base. Policy: the cube snaps straight to `target` when it is
   * more than one move away (or on first load); with target 0 or 1 it starts at the base and
   * animates (so a freshly loaded stage can play its first move).
   */
  load(baseState: CubeState, moves: readonly Move[], target: number, firstLoad: boolean): boolean {
    const key = `${Array.from(baseState).join(',')}|${moves.join(' ')}`;
    if (key === this.key && !firstLoad) return false;
    this.key = key;
    this.cancelActive();
    this.moves = moves;
    const clamped = Math.max(0, Math.min(moves.length, target));
    const startAt = firstLoad || clamped > 1 ? clamped : 0;
    this.state = applyMoves(baseState, moves.slice(0, startAt));
    this.position = startAt;
    this.paint();
    this.emit();
    return startAt === clamped;
  }

  /** Advance by `dt` seconds. */
  update(dt: number): void {
    if (!this.state || !this.pivot) return;
    if (!this.active) {
      const step = nextStep(this.position, this.target, this.moves);
      if (!step) return;
      this.begin(step);
    }
    const a = this.active;
    if (!a) return;
    a.t += dt / a.duration;
    const t = Math.min(1, a.t);
    const e = easeTurn(t);
    const pivot = this.pivot;
    const angle = a.spec.angle * e;
    if (a.spec.axis === 0) pivot.rotation.x = angle;
    else if (a.spec.axis === 1) pivot.rotation.y = angle;
    else pivot.rotation.z = angle;
    if (this.reducedMotion) {
      pivot.scale.set(1, 1, 1);
    } else {
      // Subtle squash-and-stretch: compress along the turn axis, bulge across it.
      const k = Math.sin(Math.PI * t);
      const along = 1 - 0.05 * k;
      const across = 1 + 0.025 * k;
      pivot.scale.set(
        a.spec.axis === 0 ? along : across,
        a.spec.axis === 1 ? along : across,
        a.spec.axis === 2 ? along : across,
      );
    }
    if (a.t >= 1) this.commit(a);
  }

  private begin(step: PlaybackStep): void {
    const pivot = this.pivot;
    if (!pivot) return;
    const spec = turnSpec(step.move);
    const layer: Object3D[] = [];
    CUBIE_POSITIONS.forEach((pos, i) => {
      if (inLayer(pos, spec)) {
        pivot.add(this.cubies[i]);
        layer.push(this.cubies[i]);
      }
    });
    this.active = {
      step,
      spec,
      cubies: layer,
      t: 0,
      duration: turnDuration(spec.half, this.reducedMotion, this.speed),
    };
    this.emit();
  }

  private commit(a: ActiveTurn): void {
    this.resetLayer(a);
    this.active = null;
    this.state = applyMoves(this.state as CubeState, [a.step.move]);
    this.position = a.step.nextPosition;
    this.paint();
    this.emit();
    this.onReached(this.position);
  }

  private cancelActive(): void {
    if (this.active) {
      this.resetLayer(this.active);
      this.active = null;
    }
  }

  /** Put the layer's cubies back under the cube group at their grid positions, and reset the pivot. */
  private resetLayer(a: ActiveTurn): void {
    const pivot = this.pivot;
    const cube = this.cubeGroup;
    if (!pivot || !cube) return;
    pivot.rotation.set(0, 0, 0);
    pivot.scale.set(1, 1, 1);
    for (const c of a.cubies) {
      const i = this.cubies.indexOf(c);
      const p = CUBIE_POSITIONS[i];
      cube.add(c);
      c.position.set(p[0] * SPACING, p[1] * SPACING, p[2] * SPACING);
      c.quaternion.identity();
    }
  }

  private paint(): void {
    if (!this.state || !this.materials) return;
    const colors = getFaceColors(this.state);
    FACES.forEach((face, f) => {
      for (let i = 0; i < 9; i++) {
        const mesh = this.stickers[f * 9 + i];
        if (mesh) mesh.material = this.materials![colors[face][i]];
      }
    });
  }

  private emit(): void {
    this.onStatus({ position: this.position, animating: this.active !== null });
  }
}

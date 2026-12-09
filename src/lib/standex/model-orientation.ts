/** Presentation of the WHOLE imported assembly. File-space poses, attachments,
 * motion and physics never include this transform. Angles are exact quarter turns. */
import { Box3, Euler, Matrix4, Vector3 } from "three";
import type { MachineAssembly } from "./machine-assembly";
import type { Vec3, WorkshopConfig } from "./magnetic-workshop";

export type ModelTurnAxis = "x" | "y" | "z";
export const ORIGINAL_ORIENTATION: Vec3 = [0, 0, 0];

export function validModelOrientation(value: unknown): value is Vec3 {
  return (
    Array.isArray(value) && value.length === 3 && value.every((n) => [0, 90, 180, 270].includes(n))
  );
}

function rotationMatrix(orientation: Vec3 = ORIGINAL_ORIENTATION): Matrix4 {
  const matrix = new Matrix4().makeRotationFromEuler(
    new Euler(...(orientation.map((n) => (n * Math.PI) / 180) as Vec3)),
  );
  // Quarter turns form exact signed permutations. Avoid drift after repeated clicks.
  matrix.elements.forEach((n, i) => {
    matrix.elements[i] = Math.round(n) || 0;
  });
  return matrix;
}

/** Rotate around a fixed scene axis, even after combining several directions. */
export function turnModel(
  orientation: Vec3 | undefined,
  axis: ModelTurnAxis,
  direction: -1 | 1,
): Vec3 {
  const delta: Vec3 = [0, 0, 0];
  delta[axis === "x" ? 0 : axis === "y" ? 1 : 2] = direction * 90;
  const matrix = rotationMatrix(orientation).premultiply(rotationMatrix(delta));
  const euler = new Euler().setFromRotationMatrix(matrix, "XYZ");
  return [euler.x, euler.y, euler.z].map(
    (n) => (((Math.round(n / (Math.PI / 2)) % 4) + 4) % 4) * 90,
  ) as Vec3;
}

export function isOriginalOrientation(orientation: Vec3 | undefined): boolean {
  return rotationMatrix(orientation).equals(new Matrix4());
}

export interface ModelPresentation {
  matrix: Matrix4;
  inverse: Matrix4;
}

/** Rotate about the static assembly centre; never move its file-space origin. */
export function modelPresentation(orientation: Vec3 | undefined, center: Vec3): ModelPresentation {
  const matrix = rotationMatrix(orientation);
  const pivot = new Vector3(...center);
  matrix.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(matrix)));
  return { matrix, inverse: matrix.clone().invert() };
}

export function presentedPoint(matrix: Matrix4, point: Vec3): Vec3 {
  return new Vector3(...point).applyMatrix4(matrix).toArray() as Vec3;
}

export function presentedDirection(matrix: Matrix4, direction: Vec3): Vec3 {
  return new Vector3(...direction).transformDirection(matrix).toArray() as Vec3;
}

/** Pointer rays enter in scene coordinates; all mounting tools consume file coordinates. */
export function modelRay(presentation: ModelPresentation, origin: Vec3, direction: Vec3) {
  return {
    origin: presentedPoint(presentation.inverse, origin),
    direction: presentedDirection(presentation.inverse, direction),
  };
}

export function modelFloor(
  asset: { min: Vec3; size: Vec3; center: Vec3 },
  presentation: ModelPresentation,
): Vec3 {
  const box = new Box3(
    new Vector3(...asset.min),
    new Vector3(...(asset.min.map((n, i) => n + asset.size[i]!) as Vec3)),
  );
  box.applyMatrix4(presentation.matrix);
  return [asset.center[0], box.min.y - 0.5, asset.center[2]];
}

/** Presentation changes must not invalidate prepared fields or contact timelines. */
export function withoutModelOrientation(config: WorkshopConfig): WorkshopConfig {
  if (!config.machine?.modelOrientation) return config;
  const { modelOrientation: _orientation, ...machine } = config.machine;
  return { ...config, machine };
}

/** Undo/redo a display change without pausing playback or rebuilding attachments. */
export function onlyModelOrientationChanged(
  before: MachineAssembly,
  after: MachineAssembly,
): boolean {
  const { modelOrientation: _before, ...a } = before;
  const { modelOrientation: _after, ...b } = after;
  return JSON.stringify(a) === JSON.stringify(b);
}

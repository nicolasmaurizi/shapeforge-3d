import type { ObjectTransform, TransformAxis, Vector3Configuration } from "@/domain/entities/ObjectTransform";

export type TransformUpdateResult =
  | { success: true; transform: ObjectTransform; normalizedValue?: number }
  | { success: false; error: string };

const POSITION_LIMIT = 20;
const SCALE_MINIMUM = 0.1;
const SCALE_MAXIMUM = 10;

export class ObjectTransformService {
  public static updateAxis(transform: ObjectTransform, category: "position" | "rotation" | "scale", axis: TransformAxis, value: number): TransformUpdateResult {
    if (!Number.isFinite(value)) return { success: false, error: "Value must be a finite number." };
    if (category === "position" && Math.abs(value) > POSITION_LIMIT) return { success: false, error: `Position must be between -${POSITION_LIMIT} and ${POSITION_LIMIT}.` };
    if (category === "scale" && (value < SCALE_MINIMUM || value > SCALE_MAXIMUM)) return { success: false, error: `Scale must be between ${SCALE_MINIMUM} and ${SCALE_MAXIMUM}.` };
    const nextCategory: Vector3Configuration = { ...transform[category], [axis]: this.normalize(value, category === "scale" ? 2 : 3) };
    return { success: true, transform: { ...transform, [category]: nextCategory }, normalizedValue: nextCategory[axis] };
  }

  public static updateTransform(transform: ObjectTransform): TransformUpdateResult {
    for (const category of ["position", "rotation", "scale"] as const) {
      for (const axis of ["x", "y", "z"] as const) {
        const result = this.updateAxis(transform, category, axis, transform[category][axis]);
        if (!result.success) return result;
      }
    }
    return { success: true, transform: { position: { ...transform.position }, rotation: { ...transform.rotation }, scale: { ...transform.scale } } };
  }

  public static reset(): ObjectTransform {
    return { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 } };
  }

  public static degreesToRadians(rotation: Vector3Configuration): Vector3Configuration {
    return { x: THREE_PI * rotation.x / 180, y: THREE_PI * rotation.y / 180, z: THREE_PI * rotation.z / 180 };
  }

  public static radiansToDegrees(rotation: Vector3Configuration): Vector3Configuration {
    return { x: this.round(rotation.x * 180 / THREE_PI), y: this.round(rotation.y * 180 / THREE_PI), z: this.round(rotation.z * 180 / THREE_PI) };
  }

  private static normalize(value: number, decimals: number): number {
    return Number(value.toFixed(decimals));
  }

  private static round(value: number): number {
    return this.normalize(value, 2);
  }
}

const THREE_PI = Math.PI;

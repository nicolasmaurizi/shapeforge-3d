export type TransformMode = "translate" | "rotate" | "scale";
export type TransformSpace = "local" | "world";
export type TransformAxis = "x" | "y" | "z";

export interface Vector3Configuration {
  x: number;
  y: number;
  z: number;
}

export interface ObjectTransform {
  position: Vector3Configuration;
  rotation: Vector3Configuration;
  scale: Vector3Configuration;
}

export const DEFAULT_OBJECT_TRANSFORM: ObjectTransform = {
  position: { x: 0, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  scale: { x: 1, y: 1, z: 1 },
};

import type { SceneObject } from "@/domain/entities/SceneObject";

export type SceneObjectId = string;

export interface SerializableTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export type SceneObjectData = SceneObject;

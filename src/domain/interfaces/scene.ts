export type SceneObjectId = string;

export interface SerializableTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export interface SceneObjectData {
  id: SceneObjectId;
  name: string;
  type: string;
  transform: SerializableTransform;
}

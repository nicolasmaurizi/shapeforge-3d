import { createDefaultGeometryConfiguration, GeometryType } from "@/domain/entities/GeometryConfiguration";
import { createDefaultSceneObject, type SceneObject } from "@/domain/entities/SceneObject";
import { MAX_SCENE_OBJECT_NAME_LENGTH } from "@/domain/entities/SceneDocument";

export { MAX_SCENE_OBJECT_NAME_LENGTH } from "@/domain/entities/SceneDocument";

export function createSceneObjectId(objects: readonly SceneObject[]): string {
  const used = new Set(objects.map((object) => object.id));
  let index = 1;
  while (used.has(`scene-object-${index}`)) index += 1;
  return `scene-object-${index}`;
}

export function createSceneObject(type: GeometryType, id: string, index: number): SceneObject {
  const object = createDefaultSceneObject();
  const geometry = createDefaultGeometryConfiguration(type, id);
  return { ...object, id, name: `${geometry.name} ${index + 1}`, geometry, position: [index * 2.5, 0, 0] };
}

export function duplicateSceneObject(object: SceneObject, id: string): SceneObject {
  return { ...object, id, name: `${object.name} Copy`, geometry: { ...object.geometry, id }, position: [object.position[0] + 1.5, object.position[1], object.position[2] + 1.5], material: { ...object.material } };
}

export function renameSceneObject(object: SceneObject, name: string): SceneObject | null {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > MAX_SCENE_OBJECT_NAME_LENGTH) return null;
  return { ...object, name: trimmed };
}

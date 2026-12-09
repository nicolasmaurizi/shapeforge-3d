import { GeometryType, getGeometryParameterDefinitions, type GeometryConfiguration, type GeometryParameterKey, type GeometryParameters } from "@/domain/entities/GeometryConfiguration";
import { MaterialPreset, TexturePreset, normalizeHexColor, type MaterialConfiguration } from "@/domain/entities/MaterialConfiguration";
import type { SceneObject } from "@/domain/entities/SceneObject";

export const SCENE_SCHEMA_VERSION = 1 as const;
export const SCENE_APPLICATION_NAME = "ShapeForge 3D" as const;
/** Conservative browser-editor limits shared by file import and local persistence. */
export const MAX_SCENE_OBJECT_COUNT = 100;
export const MAX_SCENE_SERIALIZED_BYTES = 5 * 1024 * 1024;
export const MAX_SCENE_OBJECT_NAME_LENGTH = 64;

export interface SceneDocument {
  schemaVersion: typeof SCENE_SCHEMA_VERSION;
  metadata: { application: typeof SCENE_APPLICATION_NAME; exportedAt: string };
  scene: { objects: SceneObject[]; selectedObjectId: string | null };
}

export class SceneDocumentValidationError extends Error {
  public constructor(message: string) { super(message); this.name = "SceneDocumentValidationError"; }
}

export class SceneSerializer {
  public static serialize(objects: readonly SceneObject[], selectedObjectId: string | null, exportedAt = new Date().toISOString()): string {
    const document = this.createDocument(objects, selectedObjectId, exportedAt);
    const serialized = JSON.stringify(document, null, 2);
    assertSerializedSize(serialized);
    return serialized;
  }

  public static createDocument(objects: readonly SceneObject[], selectedObjectId: string | null, exportedAt = new Date().toISOString()): SceneDocument {
    const normalized = validateScene(objects, selectedObjectId);
    return { schemaVersion: SCENE_SCHEMA_VERSION, metadata: { application: SCENE_APPLICATION_NAME, exportedAt }, scene: normalized };
  }

  public static deserialize(value: string | unknown): SceneDocument {
    let parsed: unknown = value;
    if (typeof value === "string") {
      assertSerializedSize(value);
      try { parsed = JSON.parse(value) as unknown; } catch { throw new SceneDocumentValidationError("Scene file is not valid JSON."); }
    }
    return validateDocument(parsed);
  }
}

function validateDocument(value: unknown): SceneDocument {
  if (!isRecord(value)) throw new SceneDocumentValidationError("Scene document must be an object.");
  if (value.schemaVersion !== SCENE_SCHEMA_VERSION) throw new SceneDocumentValidationError(`Unsupported scene schema version: ${String(value.schemaVersion)}.`);
  if (!isRecord(value.scene) || !Array.isArray(value.scene.objects)) throw new SceneDocumentValidationError("Scene document is missing its object collection.");
  const selectedObjectId = value.scene.selectedObjectId === null ? null : requireString(value.scene.selectedObjectId, "selectedObjectId");
  const metadata = isRecord(value.metadata) ? value.metadata : {};
  const exportedAt = typeof metadata.exportedAt === "string" && !Number.isNaN(Date.parse(metadata.exportedAt)) ? metadata.exportedAt : new Date(0).toISOString();
  return { schemaVersion: SCENE_SCHEMA_VERSION, metadata: { application: SCENE_APPLICATION_NAME, exportedAt }, scene: validateScene(value.scene.objects, selectedObjectId) };
}

function validateScene(objects: readonly unknown[], selectedObjectId: string | null): { objects: SceneObject[]; selectedObjectId: string | null } {
  if (objects.length > MAX_SCENE_OBJECT_COUNT) throw new SceneDocumentValidationError(`Scenes cannot contain more than ${MAX_SCENE_OBJECT_COUNT} objects.`);
  const ids = new Set<string>();
  const normalized = objects.map((value, index) => {
    const object = validateSceneObject(value, index);
    if (ids.has(object.id)) throw new SceneDocumentValidationError(`Duplicate object ID: ${object.id}.`);
    ids.add(object.id);
    return object;
  });
  if (selectedObjectId !== null && !ids.has(selectedObjectId)) throw new SceneDocumentValidationError("Selected object ID does not exist in the scene.");
  return { objects: normalized, selectedObjectId };
}

function validateSceneObject(value: unknown, index: number): SceneObject {
  if (!isRecord(value)) throw new SceneDocumentValidationError(`Scene object ${index + 1} must be an object.`);
  const id = requireString(value.id, `object ${index + 1} ID`);
  const name = requireString(value.name, `object ${id} name`);
  if (name.length > MAX_SCENE_OBJECT_NAME_LENGTH) throw new SceneDocumentValidationError(`Object ${id} name must be ${MAX_SCENE_OBJECT_NAME_LENGTH} characters or fewer.`);
  return { id, name, geometry: validateGeometry(value.geometry, id), position: validateVector(value.position, `object ${id} position`, 20, false), rotation: validateVector(value.rotation, `object ${id} rotation`, Number.POSITIVE_INFINITY, false), scale: validateVector(value.scale, `object ${id} scale`, 10, true), material: validateMaterial(value.material, id) };
}

function validateGeometry(value: unknown, id: string): GeometryConfiguration {
  if (!isRecord(value) || !isRecord(value.parameters)) throw new SceneDocumentValidationError(`Object ${id} has an invalid geometry configuration.`);
  const type = value.parameters.type;
  if (!isGeometryType(type)) throw new SceneDocumentValidationError(`Object ${id} has an unsupported geometry type.`);
  return { id, name: typeof value.name === "string" && value.name.trim() ? value.name : type, parameters: validateGeometryParameters(value.parameters, type, id) };
}

function validateGeometryParameters(value: Record<string, unknown>, type: GeometryType, id: string): GeometryParameters {
  switch (type) {
    case GeometryType.Box:
      return { type, width: validateGeometryParameter(value, type, "width", id), height: validateGeometryParameter(value, type, "height", id), depth: validateGeometryParameter(value, type, "depth", id) };
    case GeometryType.Sphere:
      return { type, radius: validateGeometryParameter(value, type, "radius", id), widthSegments: validateGeometryParameter(value, type, "widthSegments", id), heightSegments: validateGeometryParameter(value, type, "heightSegments", id) };
    case GeometryType.Cylinder:
      return { type, radiusTop: validateGeometryParameter(value, type, "radiusTop", id), radiusBottom: validateGeometryParameter(value, type, "radiusBottom", id), height: validateGeometryParameter(value, type, "height", id), radialSegments: validateGeometryParameter(value, type, "radialSegments", id) };
    case GeometryType.Cone:
      return { type, radius: validateGeometryParameter(value, type, "radius", id), height: validateGeometryParameter(value, type, "height", id), radialSegments: validateGeometryParameter(value, type, "radialSegments", id) };
  }
}

function validateGeometryParameter(value: Record<string, unknown>, type: GeometryType, key: GeometryParameterKey, id: string): number {
  const definition = getGeometryParameterDefinitions(type).find((item) => item.key === key);
  const number = value[key];
  if (!definition || typeof number !== "number" || !Number.isFinite(number) || number < definition.min || number > definition.max || (definition.numericType === "integer" && !Number.isInteger(number))) {
    throw new SceneDocumentValidationError(`Object ${id} has an invalid ${definition?.label ?? key}.`);
  }
  return number;
}

function validateMaterial(value: unknown, id: string): MaterialConfiguration {
  if (!isRecord(value) || !isEnum(value.preset, MaterialPreset) || !isEnum(value.texture, TexturePreset) || typeof value.color !== "string" || !normalizeHexColor(value.color) || typeof value.transparent !== "boolean" || typeof value.wireframe !== "boolean") throw new SceneDocumentValidationError(`Object ${id} has an invalid material configuration.`);
  const metalness = requireNumber(value.metalness, "metalness", 0, 1, id);
  const roughness = requireNumber(value.roughness, "roughness", 0, 1, id);
  const opacity = requireNumber(value.opacity, "opacity", 0, 1, id);
  const transmission = requireNumber(value.transmission, "transmission", 0, 1, id);
  const ior = requireNumber(value.ior, "ior", 1, 2.5, id);
  const thickness = requireNumber(value.thickness, "thickness", 0, 10, id);
  return { preset: value.preset, color: normalizeHexColor(value.color)!, metalness, roughness, opacity, transparent: value.transparent, transmission, ior, thickness, wireframe: value.wireframe, texture: value.texture };
}

function validateVector(value: unknown, label: string, limit: number, scale: boolean): [number, number, number] {
  if (!Array.isArray(value) || value.length !== 3 || value.some((item) => typeof item !== "number" || !Number.isFinite(item))) throw new SceneDocumentValidationError(`${label} must contain three finite numbers.`);
  const vector = value as number[];
  if (scale ? vector.some((item) => item < 0.1 || item > limit) : vector.some((item) => Math.abs(item) > limit)) throw new SceneDocumentValidationError(`${label} contains an out-of-range value.`);
  return [vector[0], vector[1], vector[2]];
}

function requireString(value: unknown, label: string): string { if (typeof value !== "string" || !value.trim()) throw new SceneDocumentValidationError(`${label} must be a non-empty string.`); return value.trim(); }
function assertSerializedSize(value: string): void {
  if (new TextEncoder().encode(value).byteLength > MAX_SCENE_SERIALIZED_BYTES) throw new SceneDocumentValidationError(`Scene files must be smaller than ${MAX_SCENE_SERIALIZED_BYTES / (1024 * 1024)} MB.`);
}
function requireNumber(value: unknown, label: string, min: number, max: number, id: string): number { if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw new SceneDocumentValidationError(`Object ${id} has an invalid material ${label}.`); return value; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function isEnum<T extends Record<string, string>>(value: unknown, enumeration: T): value is T[keyof T] { return Object.values(enumeration).includes(value as T[keyof T]); }
function isGeometryType(value: unknown): value is GeometryType { return isEnum(value, GeometryType); }

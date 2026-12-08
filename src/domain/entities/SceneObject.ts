import { createDefaultGeometryConfiguration, DEFAULT_GEOMETRY_ID, GeometryType } from "./GeometryConfiguration";
import type { GeometryConfiguration } from "./GeometryConfiguration";

export type Vector3Tuple = [number, number, number];

export interface MaterialConfiguration {
  color: string;
  metalness: number;
  roughness: number;
}

export interface SceneObject {
  id: string;
  name: string;
  geometry: GeometryConfiguration;
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  scale: Vector3Tuple;
  material: MaterialConfiguration;
}

export function getGroundAlignedY(configuration: GeometryConfiguration): number {
  switch (configuration.parameters.type) {
    case GeometryType.Box:
    case GeometryType.Cylinder:
    case GeometryType.Cone:
      return configuration.parameters.height / 2;
    case GeometryType.Sphere:
      return configuration.parameters.radius;
  }
}

export function createDefaultSceneObject(): SceneObject {
  const geometry = createDefaultGeometryConfiguration(GeometryType.Box, DEFAULT_GEOMETRY_ID);
  return {
    id: DEFAULT_GEOMETRY_ID,
    name: geometry.name,
    geometry,
    position: [0, getGroundAlignedY(geometry), 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    material: { color: "#4c9dff", metalness: 0.15, roughness: 0.45 },
  };
}

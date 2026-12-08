export enum GeometryType {
  Box = "box",
  Sphere = "sphere",
  Cylinder = "cylinder",
  Cone = "cone",
}

export interface BoxGeometryParameters {
  type: GeometryType.Box;
  width: number;
  height: number;
  depth: number;
}

export interface SphereGeometryParameters {
  type: GeometryType.Sphere;
  radius: number;
  widthSegments: number;
  heightSegments: number;
}

export interface CylinderGeometryParameters {
  type: GeometryType.Cylinder;
  radiusTop: number;
  radiusBottom: number;
  height: number;
  radialSegments: number;
}

export interface ConeGeometryParameters {
  type: GeometryType.Cone;
  radius: number;
  height: number;
  radialSegments: number;
}

export type GeometryParameters =
  | BoxGeometryParameters
  | SphereGeometryParameters
  | CylinderGeometryParameters
  | ConeGeometryParameters;

export interface GeometryConfiguration {
  id: string;
  name: string;
  parameters: GeometryParameters;
}

export const DEFAULT_GEOMETRY_ID = "scene-object-1";

const GEOMETRY_NAMES: Record<GeometryType, string> = {
  [GeometryType.Box]: "Box",
  [GeometryType.Sphere]: "Sphere",
  [GeometryType.Cylinder]: "Cylinder",
  [GeometryType.Cone]: "Cone",
};

export const GEOMETRY_DEFAULTS: Record<GeometryType, GeometryParameters> = {
  [GeometryType.Box]: { type: GeometryType.Box, width: 2, height: 2, depth: 2 },
  [GeometryType.Sphere]: { type: GeometryType.Sphere, radius: 1, widthSegments: 32, heightSegments: 24 },
  [GeometryType.Cylinder]: { type: GeometryType.Cylinder, radiusTop: 1, radiusBottom: 1, height: 2, radialSegments: 32 },
  [GeometryType.Cone]: { type: GeometryType.Cone, radius: 1, height: 2, radialSegments: 32 },
};

export function createDefaultGeometryConfiguration(
  type: GeometryType = GeometryType.Box,
  id: string = DEFAULT_GEOMETRY_ID,
): GeometryConfiguration {
  return { id, name: GEOMETRY_NAMES[type], parameters: { ...GEOMETRY_DEFAULTS[type] } } as GeometryConfiguration;
}

export function getGeometryParametersSummary(configuration: GeometryConfiguration): string[] {
  const parameters = configuration.parameters;
  switch (parameters.type) {
    case GeometryType.Box:
      return [`Width: ${parameters.width}`, `Height: ${parameters.height}`, `Depth: ${parameters.depth}`];
    case GeometryType.Sphere:
      return [`Radius: ${parameters.radius}`, `Segments: ${parameters.widthSegments} × ${parameters.heightSegments}`];
    case GeometryType.Cylinder:
      return [`Top radius: ${parameters.radiusTop}`, `Bottom radius: ${parameters.radiusBottom}`, `Height: ${parameters.height}`, `Radial segments: ${parameters.radialSegments}`];
    case GeometryType.Cone:
      return [`Radius: ${parameters.radius}`, `Height: ${parameters.height}`, `Radial segments: ${parameters.radialSegments}`];
  }
}

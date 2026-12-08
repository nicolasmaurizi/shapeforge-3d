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

export type GeometryParameters = BoxGeometryParameters | SphereGeometryParameters | CylinderGeometryParameters | ConeGeometryParameters;

export interface GeometryConfiguration {
  id: string;
  name: string;
  parameters: GeometryParameters;
}

export type GeometryParameterKey = "width" | "height" | "depth" | "radius" | "widthSegments" | "heightSegments" | "radiusTop" | "radiusBottom" | "radialSegments";

export interface GeometryParameterDefinition {
  key: GeometryParameterKey;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  numericType: "integer" | "decimal";
  unit?: string;
}

export const DEFAULT_GEOMETRY_ID = "scene-object-1";

const GEOMETRY_NAMES: Record<GeometryType, string> = {
  [GeometryType.Box]: "Box",
  [GeometryType.Sphere]: "Sphere",
  [GeometryType.Cylinder]: "Cylinder",
  [GeometryType.Cone]: "Cone",
};

export type GeometryDefaults = {
  [GeometryType.Box]: BoxGeometryParameters;
  [GeometryType.Sphere]: SphereGeometryParameters;
  [GeometryType.Cylinder]: CylinderGeometryParameters;
  [GeometryType.Cone]: ConeGeometryParameters;
};

export const GEOMETRY_DEFAULTS: GeometryDefaults = {
  [GeometryType.Box]: { type: GeometryType.Box, width: 2, height: 2, depth: 2 },
  [GeometryType.Sphere]: { type: GeometryType.Sphere, radius: 1, widthSegments: 32, heightSegments: 24 },
  [GeometryType.Cylinder]: { type: GeometryType.Cylinder, radiusTop: 1, radiusBottom: 1, height: 2, radialSegments: 32 },
  [GeometryType.Cone]: { type: GeometryType.Cone, radius: 1, height: 2, radialSegments: 32 },
};

const decimalDefinition = (key: GeometryParameterKey, label: string, defaultValue: number, unit = "units"): GeometryParameterDefinition => ({ key, label, min: 0.1, max: 10, step: 0.1, defaultValue, numericType: "decimal", unit });
const integerDefinition = (key: GeometryParameterKey, label: string, defaultValue: number, min = 3): GeometryParameterDefinition => ({ key, label, min, max: 128, step: 1, defaultValue, numericType: "integer" });

export const GEOMETRY_PARAMETER_DEFINITIONS: Record<GeometryType, readonly GeometryParameterDefinition[]> = {
  [GeometryType.Box]: [
    decimalDefinition("width", "Width", GEOMETRY_DEFAULTS[GeometryType.Box].width),
    decimalDefinition("height", "Height", GEOMETRY_DEFAULTS[GeometryType.Box].height),
    decimalDefinition("depth", "Depth", GEOMETRY_DEFAULTS[GeometryType.Box].depth),
  ],
  [GeometryType.Sphere]: [
    decimalDefinition("radius", "Radius", GEOMETRY_DEFAULTS[GeometryType.Sphere].radius),
    integerDefinition("widthSegments", "Width segments", GEOMETRY_DEFAULTS[GeometryType.Sphere].widthSegments),
    integerDefinition("heightSegments", "Height segments", GEOMETRY_DEFAULTS[GeometryType.Sphere].heightSegments, 2),
  ],
  [GeometryType.Cylinder]: [
    decimalDefinition("radiusTop", "Top radius", GEOMETRY_DEFAULTS[GeometryType.Cylinder].radiusTop),
    decimalDefinition("radiusBottom", "Bottom radius", GEOMETRY_DEFAULTS[GeometryType.Cylinder].radiusBottom),
    decimalDefinition("height", "Height", GEOMETRY_DEFAULTS[GeometryType.Cylinder].height),
    integerDefinition("radialSegments", "Radial segments", GEOMETRY_DEFAULTS[GeometryType.Cylinder].radialSegments),
  ],
  [GeometryType.Cone]: [
    decimalDefinition("radius", "Radius", GEOMETRY_DEFAULTS[GeometryType.Cone].radius),
    decimalDefinition("height", "Height", GEOMETRY_DEFAULTS[GeometryType.Cone].height),
    integerDefinition("radialSegments", "Radial segments", GEOMETRY_DEFAULTS[GeometryType.Cone].radialSegments),
  ],
};

export function createDefaultGeometryConfiguration(type: GeometryType = GeometryType.Box, id: string = DEFAULT_GEOMETRY_ID): GeometryConfiguration {
  return { id, name: GEOMETRY_NAMES[type], parameters: { ...GEOMETRY_DEFAULTS[type] } } as GeometryConfiguration;
}

export function getGeometryParameterDefinitions(type: GeometryType): readonly GeometryParameterDefinition[] {
  return GEOMETRY_PARAMETER_DEFINITIONS[type];
}

export function getGeometryParameterValue(configuration: GeometryConfiguration, key: GeometryParameterKey): number | undefined {
  const parameters = configuration.parameters;
  switch (parameters.type) {
    case GeometryType.Box:
      return key === "width" || key === "height" || key === "depth" ? parameters[key] : undefined;
    case GeometryType.Sphere:
      return key === "radius" || key === "widthSegments" || key === "heightSegments" ? parameters[key] : undefined;
    case GeometryType.Cylinder:
      return key === "radiusTop" || key === "radiusBottom" || key === "height" || key === "radialSegments" ? parameters[key] : undefined;
    case GeometryType.Cone:
      return key === "radius" || key === "height" || key === "radialSegments" ? parameters[key] : undefined;
  }
}

export function getGeometryParametersSummary(configuration: GeometryConfiguration): string[] {
  return getGeometryParameterDefinitions(configuration.parameters.type).map((definition) => {
    const value = getGeometryParameterValue(configuration, definition.key);
    return `${definition.label}: ${value}${definition.unit ? ` ${definition.unit}` : ""}`;
  });
}

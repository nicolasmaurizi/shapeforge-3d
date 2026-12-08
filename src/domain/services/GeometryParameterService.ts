import {
  createDefaultGeometryConfiguration,
  getGeometryParameterDefinitions,
  type GeometryConfiguration,
  type GeometryParameterDefinition,
  type GeometryParameterKey,
} from "@/domain/entities/GeometryConfiguration";

export type GeometryParameterUpdateResult =
  | { success: true; configuration: GeometryConfiguration; normalizedValue: number }
  | { success: false; error: string };

export class GeometryParameterService {
  public static update(configuration: GeometryConfiguration, key: GeometryParameterKey, value: number): GeometryParameterUpdateResult {
    const definition = getGeometryParameterDefinitions(configuration.parameters.type).find((item) => item.key === key);
    if (!definition) return { success: false, error: `${key} is not valid for ${configuration.name}.` };

    const validation = this.validate(definition, value);
    if (!validation.success) return validation;

    const parameters = configuration.parameters;
    let updatedParameters: typeof parameters;
    switch (parameters.type) {
      case "box":
        if (key !== "width" && key !== "height" && key !== "depth") return { success: false, error: `${key} is not valid for ${configuration.name}.` };
        updatedParameters = { ...parameters, [key]: validation.value };
        break;
      case "sphere":
        if (key !== "radius" && key !== "widthSegments" && key !== "heightSegments") return { success: false, error: `${key} is not valid for ${configuration.name}.` };
        updatedParameters = { ...parameters, [key]: validation.value };
        break;
      case "cylinder":
        if (key !== "radiusTop" && key !== "radiusBottom" && key !== "height" && key !== "radialSegments") return { success: false, error: `${key} is not valid for ${configuration.name}.` };
        updatedParameters = { ...parameters, [key]: validation.value };
        break;
      case "cone":
        if (key !== "radius" && key !== "height" && key !== "radialSegments") return { success: false, error: `${key} is not valid for ${configuration.name}.` };
        updatedParameters = { ...parameters, [key]: validation.value };
        break;
      default:
        return { success: false, error: "Unsupported geometry type or configuration." };
    }

    return { success: true, configuration: { ...configuration, parameters: updatedParameters }, normalizedValue: validation.value };
  }

  public static reset(configuration: GeometryConfiguration): GeometryConfiguration {
    return createDefaultGeometryConfiguration(configuration.parameters.type, configuration.id);
  }

  private static validate(definition: GeometryParameterDefinition, value: number): { success: true; value: number } | { success: false; error: string } {
    if (!Number.isFinite(value)) return { success: false, error: `${definition.label} must be a finite number.` };
    if (value < definition.min || value > definition.max) return { success: false, error: `${definition.label} must be between ${definition.min} and ${definition.max}.` };
    if (definition.numericType === "integer" && !Number.isInteger(value)) return { success: false, error: `${definition.label} must be a whole number.` };
    const normalizedValue = definition.numericType === "integer" ? value : Math.round(value / definition.step) * definition.step;
    return { success: true, value: Number(normalizedValue.toFixed(2)) };
  }
}

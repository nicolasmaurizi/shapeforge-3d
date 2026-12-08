import { createDefaultMaterialConfiguration, MaterialPreset, type MaterialConfiguration } from "@/domain/entities/MaterialConfiguration";

export class MaterialPresetFactory {
  public static create(preset: MaterialPreset, color = createDefaultMaterialConfiguration().color): MaterialConfiguration {
    const base = createDefaultMaterialConfiguration();
    const common = { ...base, preset, color };
    switch (preset) {
      case MaterialPreset.Matte:
        return { ...common, metalness: 0, roughness: 0.85, transmission: 0 };
      case MaterialPreset.Metallic:
        return { ...common, metalness: 1, roughness: 0.25, transmission: 0 };
      case MaterialPreset.Glossy:
        return { ...common, metalness: 0.1, roughness: 0.1, transmission: 0 };
      case MaterialPreset.Glass:
        return { ...common, metalness: 0, roughness: 0.05, opacity: 1, transparent: true, transmission: 0.9, ior: 1.5, thickness: 0.5 };
      case MaterialPreset.Custom:
        return { ...createDefaultMaterialConfiguration(), preset: MaterialPreset.Custom, color };
      default:
        throw new Error("Unsupported material preset.");
    }
  }
}

import { MaterialPresetFactory } from "@/domain/factories/MaterialPresetFactory";
import { createDefaultMaterialConfiguration, MaterialPreset, normalizeHexColor, TexturePreset, type MaterialConfiguration, type MaterialPropertyKey } from "@/domain/entities/MaterialConfiguration";

export type MaterialUpdateResult =
  | { success: true; configuration: MaterialConfiguration; normalizedValue?: number | string | boolean }
  | { success: false; error: string };

export class MaterialService {
  public static applyPreset(current: MaterialConfiguration, preset: MaterialPreset): MaterialConfiguration {
    const next = MaterialPresetFactory.create(preset, current.color);
    return { ...next, texture: current.texture, wireframe: current.wireframe };
  }

  public static updateProperty(current: MaterialConfiguration, key: MaterialPropertyKey, value: number): MaterialUpdateResult {
    const minimum = key === "ior" ? 1 : 0;
    const maximum = key === "ior" ? 2.5 : key === "thickness" ? 10 : 1;
    if (!Number.isFinite(value) || value < minimum || value > maximum) return { success: false, error: `${key} must be between ${minimum} and ${maximum}.` };
    const configuration = { ...current, preset: MaterialPreset.Custom, [key]: Number(value.toFixed(2)) } as MaterialConfiguration;
    return { success: true, configuration: this.withTransparency(configuration), normalizedValue: configuration[key] };
  }

  public static setColor(current: MaterialConfiguration, value: string): MaterialUpdateResult {
    const color = normalizeHexColor(value);
    if (!color) return { success: false, error: "Use a six-digit hexadecimal color such as #4C9DFF." };
    return { success: true, configuration: { ...current, preset: MaterialPreset.Custom, color }, normalizedValue: color };
  }

  public static setTexture(current: MaterialConfiguration, texture: TexturePreset): MaterialConfiguration {
    return { ...current, texture };
  }

  public static setWireframe(current: MaterialConfiguration, wireframe: boolean): MaterialConfiguration {
    return { ...current, preset: MaterialPreset.Custom, wireframe };
  }

  public static reset(): MaterialConfiguration {
    return createDefaultMaterialConfiguration();
  }

  private static withTransparency(configuration: MaterialConfiguration): MaterialConfiguration {
    return { ...configuration, transparent: configuration.opacity < 1 || configuration.transmission > 0 };
  }
}

export enum MaterialPreset {
  Matte = "matte",
  Metallic = "metallic",
  Glossy = "glossy",
  Glass = "glass",
  Custom = "custom",
}

export enum TexturePreset {
  None = "none",
  Wood = "wood",
  Metal = "metal",
  Stone = "stone",
}

export type MaterialPropertyKey = "metalness" | "roughness" | "opacity" | "transmission" | "ior" | "thickness";

export interface MaterialConfiguration {
  preset: MaterialPreset;
  color: string;
  metalness: number;
  roughness: number;
  opacity: number;
  transparent: boolean;
  transmission: number;
  ior: number;
  thickness: number;
  wireframe: boolean;
  texture: TexturePreset;
}

export const DEFAULT_MATERIAL_COLOR = "#4C9DFF";

export function normalizeHexColor(value: string): string | undefined {
  const normalized = value.trim().toUpperCase();
  return /^#[0-9A-F]{6}$/.test(normalized) ? normalized : undefined;
}

export function createDefaultMaterialConfiguration(): MaterialConfiguration {
  return {
    preset: MaterialPreset.Custom,
    color: DEFAULT_MATERIAL_COLOR,
    metalness: 0.15,
    roughness: 0.45,
    opacity: 1,
    transparent: false,
    transmission: 0,
    ior: 1.5,
    thickness: 0.5,
    wireframe: false,
    texture: TexturePreset.None,
  };
}

export function getMaterialPresetLabel(preset: MaterialPreset): string {
  return preset.charAt(0).toUpperCase() + preset.slice(1);
}

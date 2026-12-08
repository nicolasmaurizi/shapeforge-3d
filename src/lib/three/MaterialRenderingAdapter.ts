import * as THREE from "three";
import type { MaterialConfiguration } from "@/domain/entities/MaterialConfiguration";

export interface MaterialRenderProperties {
  color: string;
  map: THREE.Texture | undefined;
  metalness: number;
  roughness: number;
  opacity: number;
  transparent: boolean;
  wireframe: boolean;
  depthWrite: boolean;
  transmission: number;
  ior: number;
  thickness: number;
}

export function createMaterialRenderProperties(configuration: MaterialConfiguration, texture: THREE.Texture | null): MaterialRenderProperties {
  return {
    color: texture ? "#FFFFFF" : configuration.color,
    map: texture ?? undefined,
    metalness: configuration.metalness,
    roughness: configuration.roughness,
    opacity: configuration.opacity,
    transparent: configuration.transparent,
    wireframe: configuration.wireframe,
    depthWrite: !configuration.transparent,
    transmission: configuration.transmission,
    ior: configuration.ior,
    thickness: configuration.thickness,
  };
}

export function shouldUsePhysicalMaterial(configuration: MaterialConfiguration): boolean {
  return configuration.transmission > 0;
}

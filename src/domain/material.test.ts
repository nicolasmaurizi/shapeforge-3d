import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MaterialPreset, TexturePreset, createDefaultMaterialConfiguration, normalizeHexColor } from "@/domain/entities/MaterialConfiguration";
import { MaterialPresetFactory } from "@/domain/factories/MaterialPresetFactory";
import { MaterialService } from "@/domain/services/MaterialService";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import * as THREE from "three";
import { createProceduralTexture } from "@/lib/three/createProceduralTexture";
import { createMaterialRenderProperties } from "@/lib/three/MaterialRenderingAdapter";

function createCanvasContext() {
  return {
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    lineWidth: 1,
    fillRect: vi.fn(),
    stroke: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
  } as unknown as CanvasRenderingContext2D;
}

afterEach(() => vi.unstubAllGlobals());

describe("MaterialPresetFactory", () => {
  it("creates the expected preset defaults", () => {
    expect(MaterialPresetFactory.create(MaterialPreset.Matte).roughness).toBe(0.85);
    expect(MaterialPresetFactory.create(MaterialPreset.Metallic).metalness).toBe(1);
    expect(MaterialPresetFactory.create(MaterialPreset.Glossy).roughness).toBe(0.1);
    expect(MaterialPresetFactory.create(MaterialPreset.Glass)).toMatchObject({ transmission: 0.9, ior: 1.5, thickness: 0.5, transparent: true });
  });
});

describe("MaterialService", () => {
  it("normalizes valid colors and rejects invalid colors", () => {
    expect(normalizeHexColor(" #4c9dff ")).toBe("#4C9DFF");
    expect(normalizeHexColor("#fff")).toBeUndefined();
    expect(MaterialService.setColor(createDefaultMaterialConfiguration(), "#112233")).toMatchObject({ success: true, normalizedValue: "#112233" });
    expect(MaterialService.setColor(createDefaultMaterialConfiguration(), "blue").success).toBe(false);
  });

  it("transitions manual property changes to Custom and validates ranges", () => {
    const glass = MaterialPresetFactory.create(MaterialPreset.Glass);
    const roughness = MaterialService.updateProperty(glass, "roughness", 0.25);
    expect(roughness).toMatchObject({ success: true });
    if (roughness.success) expect(roughness.configuration).toMatchObject({ preset: MaterialPreset.Custom, roughness: 0.25, transmission: 0.9 });
    expect(MaterialService.updateProperty(glass, "metalness", 1.1).success).toBe(false);
    expect(MaterialService.updateProperty(glass, "ior", 1.5).success).toBe(true);
  });

  it("applies textures and wireframe without losing color", () => {
    const material = createDefaultMaterialConfiguration();
    expect(MaterialService.setTexture(material, TexturePreset.Wood)).toMatchObject({ texture: TexturePreset.Wood, color: material.color });
    expect(MaterialService.setWireframe(material, true)).toMatchObject({ wireframe: true, color: material.color, preset: MaterialPreset.Custom });
  });
});

describe("procedural textures", () => {
  it.each([TexturePreset.Wood, TexturePreset.Metal, TexturePreset.Stone])("generates a visible %s texture", (preset) => {
    const canvas = { width: 0, height: 0, getContext: () => createCanvasContext() } as unknown as HTMLCanvasElement;
    vi.stubGlobal("document", { createElement: () => canvas });
    const texture = createProceduralTexture(preset);
    expect(texture).toBeInstanceOf(THREE.CanvasTexture);
    expect(texture?.image).toBe(canvas);
    expect(texture?.image.width).toBe(128);
    expect(texture?.image.height).toBe(128);
    expect(texture?.colorSpace).toBe(THREE.SRGBColorSpace);
    expect(texture?.wrapS).toBe(THREE.RepeatWrapping);
    expect(texture?.wrapT).toBe(THREE.RepeatWrapping);
    expect(texture?.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    expect(texture?.name).toBe(`procedural-${preset}`);
    texture?.dispose();
  });

  it("assigns the generated texture as the material map without blue color tinting", () => {
    const texture = new THREE.Texture();
    const properties = createMaterialRenderProperties(createDefaultMaterialConfiguration(), texture);
    expect(properties.map).toBe(texture);
    expect(properties.color).toBe("#FFFFFF");
    expect(createMaterialRenderProperties(createDefaultMaterialConfiguration(), null).map).toBeUndefined();
    texture.dispose();
  });
});

describe("configurator material state", () => {
  beforeEach(() => {
    useConfiguratorStore.getState().resetGeometry();
    useConfiguratorStore.getState().resetMaterial();
  });

  it("changes material without changing geometry or object ID", () => {
    const before = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().changeGeometry(GeometryType.Cylinder);
    const cylinder = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().setMaterialPreset(MaterialPreset.Metallic);
    useConfiguratorStore.getState().setMaterialTexture(TexturePreset.Metal);
    const after = useConfiguratorStore.getState().sceneObjects[0];
    expect(after.id).toBe(before.id);
    expect(after.geometry).toEqual(cylinder.geometry);
    expect(after.material).toMatchObject({ preset: MaterialPreset.Metallic, texture: TexturePreset.Metal });
  });

  it("preserves the selected texture when geometry changes", () => {
    useConfiguratorStore.getState().setMaterialTexture(TexturePreset.Wood);
    useConfiguratorStore.getState().changeGeometry(GeometryType.Sphere);
    expect(useConfiguratorStore.getState().sceneObjects[0].material.texture).toBe(TexturePreset.Wood);
  });

  it("resets material while preserving geometry and position", () => {
    useConfiguratorStore.getState().changeGeometry(GeometryType.Sphere);
    const before = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().setMaterialPreset(MaterialPreset.Glass);
    useConfiguratorStore.getState().toggleWireframe(true);
    useConfiguratorStore.getState().resetMaterial();
    const after = useConfiguratorStore.getState().sceneObjects[0];
    expect(after.geometry).toEqual(before.geometry);
    expect(after.position).toEqual(before.position);
    expect(after.material).toEqual(createDefaultMaterialConfiguration());
  });
});

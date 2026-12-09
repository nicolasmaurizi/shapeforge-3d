import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { createDefaultSceneObject } from "@/domain/entities/SceneObject";
import { MaterialPreset, TexturePreset } from "@/domain/entities/MaterialConfiguration";
import { createDefaultGeometryConfiguration, GeometryType } from "@/domain/entities/GeometryConfiguration";
import { createExportScene } from "@/lib/three/createExportScene";
import { SceneExportService } from "@/domain/services/SceneExportService";

describe("createExportScene", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("creates standard materials without undefined maps or physical-only properties", () => {
    const object = createDefaultSceneObject();
    const resources = createExportScene([object]);
    const material = (resources.root.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    expect(material).toBeInstanceOf(THREE.MeshStandardMaterial);
    expect(material.map).toBeNull();
    expect("transmission" in material).toBe(false);
    expect("ior" in material).toBe(false);
    expect("thickness" in material).toBe(false);
    resources.dispose();
  });

  it("uses MeshPhysicalMaterial for glass and preserves supported values", () => {
    const object = createDefaultSceneObject();
    object.material = { ...object.material, preset: MaterialPreset.Glass, transmission: 0.8, ior: 1.45, thickness: 0.7, transparent: true, texture: TexturePreset.None };
    const resources = createExportScene([object]);
    const material = (resources.root.children[0] as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
    expect(material).toBeInstanceOf(THREE.MeshPhysicalMaterial);
    expect(material.transmission).toBe(0.8);
    expect(material.ior).toBe(1.45);
    expect(material.thickness).toBe(0.7);
    resources.dispose();
  });

  it("exports multiple objects with independent transforms and cleans resources", () => {
    const first = createDefaultSceneObject();
    const second = { ...createDefaultSceneObject(), id: "scene-object-2", name: "Sphere", geometry: { ...createDefaultGeometryConfiguration(GeometryType.Sphere, "scene-object-2"), name: "Sphere" }, position: [3, 1, -2] as [number, number, number], rotation: [0, 45, 0] as [number, number, number], scale: [2, 1, 1] as [number, number, number] };
    const resources = createExportScene([first, second]);
    expect(resources.root.children).toHaveLength(2);
    expect(resources.root.children.map((child) => child.name)).toEqual([first.name, second.name]);
    expect(resources.root.children[1].position.toArray()).toEqual([3, 2, -2]);
    expect(resources.root.children[1].scale.toArray()).toEqual([2, 1, 1]);
    resources.dispose();
    expect((resources.root.children[0] as THREE.Mesh).geometry).toBeDefined();
  });

  it("reports browser-only JSON download failures to the caller", () => {
    expect(() => SceneExportService.downloadJson([createDefaultSceneObject()], "scene-object-1")).toThrow("only available in a browser");
  });
});

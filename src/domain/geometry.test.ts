import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { GeometryFactory } from "@/domain/factories/GeometryFactory";
import { createDefaultGeometryConfiguration, GeometryType } from "@/domain/entities/GeometryConfiguration";
import { createDefaultSceneObject, getGroundAlignedY } from "@/domain/entities/SceneObject";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

describe("GeometryFactory", () => {
  it.each([
    [GeometryType.Box, THREE.BoxGeometry],
    [GeometryType.Sphere, THREE.SphereGeometry],
    [GeometryType.Cylinder, THREE.CylinderGeometry],
    [GeometryType.Cone, THREE.ConeGeometry],
  ])("creates a %s geometry", (type, expectedConstructor) => {
    const geometry = GeometryFactory.create(createDefaultGeometryConfiguration(type));
    expect(geometry).toBeInstanceOf(expectedConstructor);
    geometry.dispose();
  });

  it("applies centralized defaults and ground alignment", () => {
    const sceneObject = createDefaultSceneObject();
    expect(sceneObject.geometry.parameters).toMatchObject({ type: GeometryType.Box, width: 2, height: 2, depth: 2 });
    expect(sceneObject.position).toEqual([0, 1, 0]);
    expect(getGroundAlignedY(createDefaultGeometryConfiguration(GeometryType.Sphere))).toBe(1);
    expect(getGroundAlignedY(createDefaultGeometryConfiguration(GeometryType.Cylinder))).toBe(1);
    expect(getGroundAlignedY(createDefaultGeometryConfiguration(GeometryType.Cone))).toBe(1);
  });

  it("rejects unsupported runtime geometry types", () => {
    const invalidConfiguration = { ...createDefaultGeometryConfiguration(), parameters: { type: "torus" } } as never;
    expect(() => GeometryFactory.create(invalidConfiguration)).toThrow("Unsupported geometry type");
  });
});

describe("configurator geometry state", () => {
  it("resets geometry without changing viewport preferences", () => {
    const store = useConfiguratorStore.getState();
    store.setGridVisible(false);
    store.setAxesVisible(true);
    store.changeGeometry(GeometryType.Cone);
    store.resetGeometry();

    const state = useConfiguratorStore.getState();
    expect(state.activeGeometryType).toBe(GeometryType.Box);
    expect(state.sceneObjects[0].geometry.parameters.type).toBe(GeometryType.Box);
    expect(state.sceneObjects[0].position).toEqual([0, 1, 0]);
    expect(state.gridVisible).toBe(false);
    expect(state.axesVisible).toBe(true);
  });
});

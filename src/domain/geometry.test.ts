import { beforeEach, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GeometryFactory } from "@/domain/factories/GeometryFactory";
import { createDefaultGeometryConfiguration, GEOMETRY_DEFAULTS, GeometryType } from "@/domain/entities/GeometryConfiguration";
import { createDefaultSceneObject, getGroundAlignedY, getRenderablePosition } from "@/domain/entities/SceneObject";
import { GeometryParameterService } from "@/domain/services/GeometryParameterService";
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
    expect(GEOMETRY_DEFAULTS[GeometryType.Box]).toEqual({ type: GeometryType.Box, width: 2, height: 2, depth: 2 });
    expect(GEOMETRY_DEFAULTS[GeometryType.Sphere]).toMatchObject({ radius: 1, widthSegments: 32, heightSegments: 24 });
    expect(GEOMETRY_DEFAULTS[GeometryType.Cylinder]).toMatchObject({ radiusTop: 1, radiusBottom: 1, height: 2, radialSegments: 32 });
    expect(GEOMETRY_DEFAULTS[GeometryType.Cone]).toMatchObject({ radius: 1, height: 2, radialSegments: 32 });
    expect(sceneObject.geometry.parameters).toMatchObject({ type: GeometryType.Box, width: 2, height: 2, depth: 2 });
    expect(sceneObject.position).toEqual([0, 0, 0]);
    expect(getGroundAlignedY(createDefaultGeometryConfiguration(GeometryType.Sphere))).toBe(1);
    expect(getGroundAlignedY(createDefaultGeometryConfiguration(GeometryType.Cylinder))).toBe(1);
    expect(getGroundAlignedY(createDefaultGeometryConfiguration(GeometryType.Cone))).toBe(1);
  });

  it("rejects unsupported runtime geometry types", () => {
    const invalidConfiguration = { ...createDefaultGeometryConfiguration(), parameters: { type: "torus" } } as never;
    expect(() => GeometryFactory.create(invalidConfiguration)).toThrow("Unsupported geometry type");
  });
});

describe("GeometryParameterService", () => {
  it("updates a valid parameter immutably and normalizes decimals", () => {
    const configuration = createDefaultGeometryConfiguration(GeometryType.Box, "object-a");
    const result = GeometryParameterService.update(configuration, "width", 4.2);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.normalizedValue).toBe(4.2);
      expect(result.configuration.parameters).toMatchObject({ type: GeometryType.Box, width: 4.2, height: 2, depth: 2 });
    }
    expect(configuration.parameters).toMatchObject({ width: 2, height: 2, depth: 2 });
  });

  it.each([0, 10.1, Number.NaN, Number.POSITIVE_INFINITY])("rejects invalid continuous values: %s", (value) => {
    const result = GeometryParameterService.update(createDefaultGeometryConfiguration(GeometryType.Sphere), "radius", value);
    expect(result.success).toBe(false);
  });

  it("enforces integer segment rules and geometry-specific keys", () => {
    const sphere = createDefaultGeometryConfiguration(GeometryType.Sphere);
    expect(GeometryParameterService.update(sphere, "heightSegments", 1).success).toBe(false);
    expect(GeometryParameterService.update(sphere, "heightSegments", 2.5).success).toBe(false);
    expect(GeometryParameterService.update(sphere, "heightSegments", 24).success).toBe(true);
    expect(GeometryParameterService.update(sphere, "width", 3).success).toBe(false);
  });

  it("resets only parameters while preserving the geometry type and object ID", () => {
    const configuration = createDefaultGeometryConfiguration(GeometryType.Cylinder, "object-b");
    const updated = GeometryParameterService.update(configuration, "height", 4);
    expect(updated.success).toBe(true);
    if (updated.success) {
      const reset = GeometryParameterService.reset(updated.configuration);
      expect(reset.id).toBe("object-b");
      expect(reset.parameters).toEqual(GEOMETRY_DEFAULTS[GeometryType.Cylinder]);
    }
  });
});

describe("configurator geometry state", () => {
  beforeEach(() => {
    const store = useConfiguratorStore.getState();
    store.resetGeometry();
    store.setGridVisible(true);
    store.setAxesVisible(false);
  });

  it("switches geometry with defaults and preserves the object ID", () => {
    const before = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().changeGeometry(GeometryType.Cylinder);
    const after = useConfiguratorStore.getState().sceneObjects[0];
    expect(after.id).toBe(before.id);
    expect(after.geometry.parameters).toEqual(GEOMETRY_DEFAULTS[GeometryType.Cylinder]);
    expect(after.position).toEqual([0, 0, 0]);
  });

  it("updates the factory output and ground alignment after a parameter change", () => {
    useConfiguratorStore.getState().changeGeometry(GeometryType.Box);
    const result = useConfiguratorStore.getState().updateGeometryParameter("height", 4);
    expect(result.success).toBe(true);
    const sceneObject = useConfiguratorStore.getState().sceneObjects[0];
    expect(sceneObject.position).toEqual([0, 0, 0]);
    expect(getRenderablePosition(sceneObject)).toEqual([0, 2, 0]);
    const geometry = GeometryFactory.create(sceneObject.geometry);
    expect(geometry).toBeInstanceOf(THREE.BoxGeometry);
    expect((geometry as THREE.BoxGeometry).parameters.height).toBe(4);
    geometry.dispose();
  });

  it("resets dimensions while preserving type, ID, material, and viewport preferences", () => {
    useConfiguratorStore.getState().changeGeometry(GeometryType.Sphere);
    useConfiguratorStore.getState().setGridVisible(false);
    useConfiguratorStore.getState().setAxesVisible(true);
    const before = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().updateGeometryParameter("radius", 3);
    useConfiguratorStore.getState().resetGeometryParameters();
    const after = useConfiguratorStore.getState().sceneObjects[0];
    expect(after.geometry.parameters).toEqual(GEOMETRY_DEFAULTS[GeometryType.Sphere]);
    expect(after.geometry.parameters.type).toBe(GeometryType.Sphere);
    expect(after.id).toBe(before.id);
    expect(after.material).toEqual(before.material);
    expect(after.position).toEqual([0, 0, 0]);
    expect(useConfiguratorStore.getState().gridVisible).toBe(false);
    expect(useConfiguratorStore.getState().axesVisible).toBe(true);
  });

  it("resets geometry without changing viewport preferences", () => {
    const store = useConfiguratorStore.getState();
    store.setGridVisible(false);
    store.setAxesVisible(true);
    store.changeGeometry(GeometryType.Cone);
    store.resetGeometry();

    const state = useConfiguratorStore.getState();
    expect(state.activeGeometryType).toBe(GeometryType.Box);
    expect(state.sceneObjects[0].geometry.parameters.type).toBe(GeometryType.Box);
    expect(state.sceneObjects[0].position).toEqual([0, 0, 0]);
    expect(state.gridVisible).toBe(false);
    expect(state.axesVisible).toBe(true);
  });
});

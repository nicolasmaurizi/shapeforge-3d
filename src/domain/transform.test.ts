import { beforeEach, describe, expect, it } from "vitest";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { DEFAULT_OBJECT_TRANSFORM } from "@/domain/entities/ObjectTransform";
import { getRenderablePosition } from "@/domain/entities/SceneObject";
import { ObjectTransformService } from "@/domain/services/ObjectTransformService";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

describe("ObjectTransformService", () => {
  it("provides serializable defaults and converts degrees without losing precision", () => {
    expect(ObjectTransformService.reset()).toEqual(DEFAULT_OBJECT_TRANSFORM);
    const radians = ObjectTransformService.degreesToRadians({ x: 180, y: -90, z: 45 });
    expect(radians.x).toBeCloseTo(Math.PI);
    expect(ObjectTransformService.radiansToDegrees(radians)).toEqual({ x: 180, y: -90, z: 45 });
  });

  it("updates position, rotation, and scale axes immutably", () => {
    const transform = ObjectTransformService.reset();
    const position = ObjectTransformService.updateAxis(transform, "position", "y", 3.25);
    expect(position).toMatchObject({ success: true, normalizedValue: 3.25 });
    const rotation = ObjectTransformService.updateAxis(transform, "rotation", "z", -45);
    expect(rotation).toMatchObject({ success: true, normalizedValue: -45 });
    const scale = ObjectTransformService.updateAxis(transform, "scale", "x", 2.5);
    expect(scale).toMatchObject({ success: true, normalizedValue: 2.5 });
    expect(transform).toEqual(DEFAULT_OBJECT_TRANSFORM);
  });

  it("rejects invalid positions and scales", () => {
    const transform = ObjectTransformService.reset();
    expect(ObjectTransformService.updateAxis(transform, "position", "x", 21).success).toBe(false);
    expect(ObjectTransformService.updateAxis(transform, "position", "x", Number.NaN).success).toBe(false);
    expect(ObjectTransformService.updateAxis(transform, "scale", "y", 0).success).toBe(false);
    expect(ObjectTransformService.updateAxis(transform, "scale", "y", -1).success).toBe(false);
    expect(ObjectTransformService.updateAxis(transform, "scale", "y", 10.1).success).toBe(false);
  });
});

describe("configurator transform state", () => {
  beforeEach(() => {
    useConfiguratorStore.getState().resetGeometry();
    useConfiguratorStore.getState().setTransformMode("translate");
    useConfiguratorStore.getState().setTransformSpace("world");
  });

  it("updates transform values while preserving geometry, material, and object ID", () => {
    useConfiguratorStore.getState().changeGeometry(GeometryType.Sphere);
    const before = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().updateObjectPosition("y", 2);
    useConfiguratorStore.getState().updateObjectRotation("z", 45);
    useConfiguratorStore.getState().updateObjectScale("x", 2);
    const after = useConfiguratorStore.getState().sceneObjects[0];
    expect(after.id).toBe(before.id);
    expect(after.geometry).toEqual(before.geometry);
    expect(after.material).toEqual(before.material);
    expect(after.position).toEqual([0, 2, 0]);
    expect(after.rotation).toEqual([0, 0, 45]);
    expect(after.scale).toEqual([2, 1, 1]);
    expect(getRenderablePosition(after)).toEqual([0, 3, 0]);
  });

  it("preserves manual positioning when dimensions change", () => {
    useConfiguratorStore.getState().updateObjectPosition("y", 2);
    useConfiguratorStore.getState().updateGeometryParameter("height", 4);
    const object = useConfiguratorStore.getState().sceneObjects[0];
    expect(object.position).toEqual([0, 2, 0]);
    expect(getRenderablePosition(object)).toEqual([0, 4, 0]);
  });

  it("places the transform pivot at the visible center for every geometry and scale", () => {
    const types = [GeometryType.Box, GeometryType.Sphere, GeometryType.Cylinder, GeometryType.Cone];
    for (const type of types) {
      useConfiguratorStore.getState().changeGeometry(type);
      useConfiguratorStore.getState().updateObjectScale("y", 2);
      const object = useConfiguratorStore.getState().sceneObjects[0];
      const expectedSupport = type === GeometryType.Sphere ? 2 : 2;
      expect(getRenderablePosition(object)).toEqual([0, expectedSupport, 0]);
    }
  });

  it("supports transform mode and space changes and resets only transforms", () => {
    const before = useConfiguratorStore.getState().sceneObjects[0];
    useConfiguratorStore.getState().setTransformMode("scale");
    useConfiguratorStore.getState().setTransformSpace("local");
    useConfiguratorStore.getState().updateObjectScale("z", 3);
    useConfiguratorStore.getState().resetObjectTransform();
    const state = useConfiguratorStore.getState();
    expect(state.transformMode).toBe("scale");
    expect(state.transformSpace).toBe("local");
    expect(state.sceneObjects[0].geometry).toEqual(before.geometry);
    expect(state.sceneObjects[0].material).toEqual(before.material);
    expect(state.sceneObjects[0].position).toEqual([0, 0, 0]);
    expect(state.sceneObjects[0].rotation).toEqual([0, 0, 0]);
    expect(state.sceneObjects[0].scale).toEqual([1, 1, 1]);
  });
});

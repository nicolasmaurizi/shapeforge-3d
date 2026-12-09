import { beforeEach, describe, expect, it } from "vitest";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { MAX_SCENE_OBJECT_COUNT } from "@/domain/entities/SceneDocument";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

describe("multi-object scene management", () => {
  beforeEach(() => useConfiguratorStore.getState().resetScene());

  it("starts with one selected object and adds each supported geometry", () => {
    const store = useConfiguratorStore.getState();
    expect(store.sceneObjects).toHaveLength(1);
    expect(store.selectedObjectId).toBe(store.sceneObjects[0].id);
    for (const type of [GeometryType.Sphere, GeometryType.Cylinder, GeometryType.Cone]) store.addObject(type);
    const state = useConfiguratorStore.getState();
    expect(state.sceneObjects.map((object) => object.geometry.parameters.type)).toEqual([GeometryType.Box, GeometryType.Sphere, GeometryType.Cylinder, GeometryType.Cone]);
    expect(new Set(state.sceneObjects.map((object) => object.id)).size).toBe(4);
  });

  it("edits only the selected object and duplicates deeply with selection", () => {
    const store = useConfiguratorStore.getState();
    store.addObject(GeometryType.Sphere);
    const duplicateId = useConfiguratorStore.getState().duplicateObject();
    expect(duplicateId).toBeTruthy();
    expect(useConfiguratorStore.getState().selectedObjectId).toBe(duplicateId);
    useConfiguratorStore.getState().renameObject(duplicateId!, "Renamed");
    expect(useConfiguratorStore.getState().sceneObjects.find((object) => object.id === duplicateId)?.name).toBe("Renamed");
    expect(useConfiguratorStore.getState().sceneObjects[1].name).not.toBe("Renamed");
  });

  it("deletes deterministically, including the final object", () => {
    const store = useConfiguratorStore.getState();
    store.deleteObject();
    expect(useConfiguratorStore.getState().sceneObjects).toHaveLength(0);
    expect(useConfiguratorStore.getState().selectedObjectId).toBeNull();
    expect(useConfiguratorStore.getState().addObject(GeometryType.Cone)).toBe("scene-object-1");
  });

  it("does not replace the selected object for a no-op transform update", () => {
    const before = useConfiguratorStore.getState().sceneObjects[0];
    const result = useConfiguratorStore.getState().updateObjectPosition("x", 0);
    expect(result.success).toBe(true);
    expect(useConfiguratorStore.getState().sceneObjects[0]).toBe(before);
  });

  it("rejects the 101st object before mutating the scene", () => {
    const store = useConfiguratorStore.getState();
    for (let index = 1; index < MAX_SCENE_OBJECT_COUNT; index += 1) store.addObject(GeometryType.Box);
    const before = useConfiguratorStore.getState().sceneObjects;
    expect(store.addObject(GeometryType.Cone)).toBeNull();
    expect(useConfiguratorStore.getState().sceneObjects).toBe(before);
    expect(store.duplicateObject()).toBeNull();
    expect(useConfiguratorStore.getState().sceneObjects).toBe(before);
  });
});

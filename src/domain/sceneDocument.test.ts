import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { MaterialPreset, TexturePreset } from "@/domain/entities/MaterialConfiguration";
import { SceneDocumentValidationError, SceneSerializer } from "@/domain/entities/SceneDocument";
import { ScenePersistenceService } from "@/domain/services/ScenePersistenceService";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

describe("SceneSerializer", () => {
  beforeEach(() => useConfiguratorStore.getState().resetScene());

  it("round-trips an empty and a multi-object scene without runtime fields", () => {
    const store = useConfiguratorStore.getState();
    store.deleteObject();
    const empty = SceneSerializer.deserialize(SceneSerializer.serialize(useConfiguratorStore.getState().sceneObjects, null, "2026-01-01T00:00:00.000Z"));
    expect(empty.scene.objects).toEqual([]);
    store.addObject(GeometryType.Sphere);
    const state = useConfiguratorStore.getState();
    state.setMaterialTexture(TexturePreset.Wood);
    state.setMaterialPreset(MaterialPreset.Metallic);
    const restored = SceneSerializer.deserialize(SceneSerializer.serialize(state.sceneObjects, state.selectedObjectId));
    expect(restored.scene).toEqual({ objects: state.sceneObjects, selectedObjectId: state.selectedObjectId });
  });

  it("rejects malformed JSON, unsupported versions, duplicate IDs, and invalid numbers", () => {
    expect(() => SceneSerializer.deserialize("not json")).toThrow(SceneDocumentValidationError);
    expect(() => SceneSerializer.deserialize({ schemaVersion: 99, scene: { objects: [], selectedObjectId: null } })).toThrow("Unsupported scene schema version");
    const object = useConfiguratorStore.getState().sceneObjects[0];
    const duplicate = { schemaVersion: 1, scene: { objects: [object, object], selectedObjectId: object.id } };
    expect(() => SceneSerializer.deserialize(duplicate)).toThrow("Duplicate object ID");
    expect(() => SceneSerializer.deserialize({ schemaVersion: 1, scene: { objects: [{ ...object, position: [Number.NaN, 0, 0] }], selectedObjectId: object.id } })).toThrow("position");
  });

  it("does not accept a selection that is absent from the imported scene", () => {
    expect(() => SceneSerializer.deserialize({ schemaVersion: 1, scene: { objects: [], selectedObjectId: "missing" } })).toThrow("Selected object ID");
  });

  it("restores valid storage and reports corrupted storage without throwing", () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: () => undefined, clear: () => undefined, key: () => null, length: 0 } as Storage;
    const state = useConfiguratorStore.getState();
    expect(ScenePersistenceService.write(state.sceneObjects, state.selectedObjectId, storage).success).toBe(true);
    expect(ScenePersistenceService.read(storage).status).toBe("restored");
    values.set("shapeforge3d.scene.v1", "{}");
    expect(ScenePersistenceService.read(storage).status).toBe("invalid");
  });
});

describe("persistence lifecycle", () => {
  afterEach(() => vi.unstubAllGlobals());

  function storage(values = new Map<string, string>()): Storage {
    return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: () => undefined, clear: () => undefined, key: () => null, length: 0 } as Storage;
  }

  function resetLifecycle(): void {
    useConfiguratorStore.setState({ hasHydrated: false, persistenceStatus: "restoring", persistenceError: null });
  }

  it("reaches Saved locally for valid, missing, and empty storage", () => {
    const values = new Map<string, string>();
    const savedStorage = storage(values);
    const state = useConfiguratorStore.getState();
    ScenePersistenceService.write(state.sceneObjects, state.selectedObjectId, savedStorage);
    vi.stubGlobal("window", { localStorage: savedStorage });
    resetLifecycle();
    useConfiguratorStore.getState().restorePersistedScene();
    expect(useConfiguratorStore.getState()).toMatchObject({ hasHydrated: true, persistenceStatus: "saved", persistenceError: null });
    values.set("shapeforge3d.scene.v1", SceneSerializer.serialize([], null));
    resetLifecycle();
    useConfiguratorStore.getState().restorePersistedScene();
    expect(useConfiguratorStore.getState().sceneObjects).toEqual([]);
    expect(useConfiguratorStore.getState().persistenceStatus).toBe("saved");
  });

  it("reaches a terminal error state for invalid, unsupported, and unavailable storage", () => {
    const values = new Map([["shapeforge3d.scene.v1", "not json"]]);
    vi.stubGlobal("window", { localStorage: storage(values) });
    resetLifecycle();
    useConfiguratorStore.getState().restorePersistedScene();
    expect(useConfiguratorStore.getState().persistenceStatus).toBe("restore-failed");
    expect(useConfiguratorStore.getState().persistenceError).toBeTruthy();
    values.set("shapeforge3d.scene.v1", JSON.stringify({ schemaVersion: 99, scene: { objects: [], selectedObjectId: null } }));
    resetLifecycle();
    useConfiguratorStore.getState().restorePersistedScene();
    expect(useConfiguratorStore.getState().persistenceStatus).toBe("restore-failed");
    vi.stubGlobal("window", undefined);
    resetLifecycle();
    useConfiguratorStore.getState().restorePersistedScene();
    expect(useConfiguratorStore.getState()).toMatchObject({ hasHydrated: true, persistenceStatus: "storage-unavailable" });
  });

  it("is idempotent across Strict Mode-style remount initialization", () => {
    vi.stubGlobal("window", { localStorage: storage() });
    resetLifecycle();
    const store = useConfiguratorStore.getState();
    store.restorePersistedScene();
    const afterFirst = useConfiguratorStore.getState();
    store.restorePersistedScene();
    expect(useConfiguratorStore.getState()).toBe(afterFirst);
  });
});

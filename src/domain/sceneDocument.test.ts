import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { createDefaultGeometryConfiguration } from "@/domain/entities/GeometryConfiguration";
import { MaterialPreset, TexturePreset } from "@/domain/entities/MaterialConfiguration";
import { MAX_SCENE_OBJECT_COUNT, MAX_SCENE_OBJECT_NAME_LENGTH, MAX_SCENE_SERIALIZED_BYTES, SceneDocumentValidationError, SceneSerializer } from "@/domain/entities/SceneDocument";
import { createSceneAutosaveController, ScenePersistenceService, type SceneSnapshot } from "@/domain/services/ScenePersistenceService";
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
    expect(() => SceneSerializer.deserialize({ schemaVersion: 1, scene: { objects: [{ ...object, geometry: { ...object.geometry, parameters: { type: "torus" } } }], selectedObjectId: object.id } })).toThrow("unsupported geometry type");
    expect(() => SceneSerializer.deserialize({ schemaVersion: 1, scene: { objects: [{ ...object, geometry: { ...object.geometry, parameters: { type: GeometryType.Box, width: 0, height: 2, depth: 2 } } }], selectedObjectId: object.id } })).toThrow("Width");
  });

  it.each(Object.values(GeometryType))("parses valid %s geometry parameters without widening", (type) => {
    const object = { ...useConfiguratorStore.getState().sceneObjects[0], geometry: createDefaultGeometryConfiguration(type, "geometry-test") };
    const document = SceneSerializer.deserialize(SceneSerializer.serialize([object], object.id));
    expect(document.scene.objects[0].geometry.parameters.type).toBe(type);
  });

  it("does not accept a selection that is absent from the imported scene", () => {
    expect(() => SceneSerializer.deserialize({ schemaVersion: 1, scene: { objects: [], selectedObjectId: "missing" } })).toThrow("Selected object ID");
  });

  it("enforces centralized object, name, and serialized-size limits", () => {
    const object = useConfiguratorStore.getState().sceneObjects[0];
    const objects = Array.from({ length: MAX_SCENE_OBJECT_COUNT + 1 }, (_, index) => ({ ...object, id: `object-${index}` }));
    expect(() => SceneSerializer.createDocument(objects, null)).toThrow(`more than ${MAX_SCENE_OBJECT_COUNT}`);
    expect(() => SceneSerializer.createDocument([{ ...object, name: "x".repeat(MAX_SCENE_OBJECT_NAME_LENGTH + 1) }], object.id)).toThrow("characters or fewer");
    expect(() => SceneSerializer.deserialize("x".repeat(MAX_SCENE_SERIALIZED_BYTES + 1))).toThrow("smaller than");
  });

  it("rejects invalid imports before mutating the store", () => {
    const store = useConfiguratorStore.getState();
    const before = store.sceneObjects;
    const object = before[0];
    expect(() => store.importScene({ schemaVersion: 1, metadata: { application: "ShapeForge 3D", exportedAt: new Date().toISOString() }, scene: { objects: [{ ...object, position: [Number.POSITIVE_INFINITY, 0, 0] }], selectedObjectId: object.id } })).toThrow("position");
    expect(useConfiguratorStore.getState().sceneObjects).toBe(before);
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

describe("scene autosave controller", () => {
  afterEach(() => vi.useRealTimers());

  function snapshot(id: string): SceneSnapshot {
    return { sceneObjects: [{ id, name: id, geometry: { id, name: "Box", parameters: { type: GeometryType.Box, width: 1, height: 1, depth: 1 } }, position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], material: { preset: MaterialPreset.Matte, color: "#4C9DFF", metalness: 0, roughness: 0.85, opacity: 1, transparent: false, transmission: 0, ior: 1.5, thickness: 0.5, wireframe: false, texture: TexturePreset.None } }], selectedObjectId: id };
  }

  it("debounces rapid changes and flushes the latest snapshot once", () => {
    vi.useFakeTimers();
    const saved: string[] = [];
    const controller = createSceneAutosaveController({ delayMs: 450, onSaving: () => undefined, save: (value) => { saved.push(value.selectedObjectId ?? "none"); return { success: true }; }, onComplete: () => undefined });
    controller.schedule(snapshot("first"));
    controller.schedule(snapshot("latest"));
    vi.advanceTimersByTime(449);
    expect(saved).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(saved).toEqual(["latest"]);
    controller.flush();
    expect(saved).toEqual(["latest"]);
    controller.dispose();
  });

  it("flushes pending work during disposal and ignores later schedules", () => {
    const saved: string[] = [];
    const controller = createSceneAutosaveController({ delayMs: 450, onSaving: () => undefined, save: (value) => { saved.push(value.selectedObjectId ?? "none"); return { success: true }; }, onComplete: () => undefined });
    controller.schedule(snapshot("pending"));
    controller.dispose();
    controller.schedule(snapshot("ignored"));
    expect(saved).toEqual(["pending"]);
  });

  it("allows a failed revision to be retried by a later flush", () => {
    let attempts = 0;
    const controller = createSceneAutosaveController({ delayMs: 450, onSaving: () => undefined, save: () => { attempts += 1; return attempts === 1 ? { success: false, error: "temporary failure" } : { success: true }; }, onComplete: () => undefined });
    controller.schedule(snapshot("retry"));
    controller.flush();
    controller.flush();
    expect(attempts).toBe(2);
    controller.dispose();
  });
});

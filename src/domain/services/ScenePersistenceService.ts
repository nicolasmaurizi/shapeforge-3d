import { SceneSerializer, type SceneDocument } from "@/domain/entities/SceneDocument";
import type { SceneObject } from "@/domain/entities/SceneObject";

export const SCENE_STORAGE_KEY = "shapeforge3d.scene.v1";

export type PersistenceReadResult =
  | { status: "missing" }
  | { status: "restored"; document: SceneDocument }
  | { status: "unavailable" | "invalid"; error: string };

export type PersistenceWriteResult = { success: true } | { success: false; error: string };

export interface SceneSnapshot {
  sceneObjects: readonly SceneObject[];
  selectedObjectId: string | null;
}

export interface SceneAutosaveController {
  schedule(snapshot: SceneSnapshot): void;
  flush(): void;
  dispose(): void;
}

export class ScenePersistenceService {
  public static read(storage?: Storage): PersistenceReadResult {
    try {
      const target = storage ?? getBrowserStorage();
      if (!target) return { status: "unavailable", error: "Browser storage is unavailable." };
      const value = target.getItem(SCENE_STORAGE_KEY);
      if (value === null) return { status: "missing" };
      return { status: "restored", document: SceneSerializer.deserialize(value) };
    } catch (error) {
      return { status: "invalid", error: error instanceof Error ? error.message : "Saved scene could not be read." };
    }
  }

  public static write(objects: readonly SceneObject[], selectedObjectId: string | null, storage?: Storage): PersistenceWriteResult {
    try { const target = storage ?? getBrowserStorage(); if (!target) return { success: false, error: "Browser storage is unavailable." }; target.setItem(SCENE_STORAGE_KEY, SceneSerializer.serialize(objects, selectedObjectId)); return { success: true }; }
    catch (error) { return { success: false, error: error instanceof Error ? error.message : "Scene could not be saved." }; }
  }
}

export function createSceneAutosaveController(options: {
  delayMs: number;
  save: (snapshot: SceneSnapshot) => PersistenceWriteResult;
  onSaving: () => void;
  onComplete: (result: PersistenceWriteResult) => void;
}): SceneAutosaveController {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let latestSnapshot: SceneSnapshot | undefined;
  let latestRevision = 0;
  let completedRevision = 0;
  let disposed = false;

  const flush = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = undefined;
    }
    if (disposed || !latestSnapshot || latestRevision === completedRevision) return;
    const revision = latestRevision;
    const snapshot = latestSnapshot;
    const result = options.save(snapshot);
    if (result.success) completedRevision = revision;
    options.onComplete(result);
  };

  return {
    schedule(snapshot) {
      if (disposed) return;
      latestSnapshot = snapshot;
      latestRevision += 1;
      if (timeout) clearTimeout(timeout);
      options.onSaving();
      timeout = setTimeout(flush, options.delayMs);
    },
    flush,
    dispose() {
      if (disposed) return;
      flush();
      disposed = true;
      latestSnapshot = undefined;
    },
  };
}

function getBrowserStorage(): Storage | undefined { if (typeof window === "undefined") return undefined; try { return window.localStorage; } catch { return undefined; } }

import { SceneSerializer, type SceneDocument } from "@/domain/entities/SceneDocument";
import type { SceneObject } from "@/domain/entities/SceneObject";

export const SCENE_STORAGE_KEY = "shapeforge3d.scene.v1";

export type PersistenceReadResult =
  | { status: "missing" }
  | { status: "restored"; document: SceneDocument }
  | { status: "unavailable" | "invalid"; error: string };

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

  public static write(objects: readonly SceneObject[], selectedObjectId: string | null, storage?: Storage): { success: true } | { success: false; error: string } {
    try { const target = storage ?? getBrowserStorage(); if (!target) return { success: false, error: "Browser storage is unavailable." }; target.setItem(SCENE_STORAGE_KEY, SceneSerializer.serialize(objects, selectedObjectId)); return { success: true }; }
    catch (error) { return { success: false, error: error instanceof Error ? error.message : "Scene could not be saved." }; }
  }
}

function getBrowserStorage(): Storage | undefined { if (typeof window === "undefined") return undefined; try { return window.localStorage; } catch { return undefined; } }

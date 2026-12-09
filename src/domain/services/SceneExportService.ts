import { SceneSerializer } from "@/domain/entities/SceneDocument";
import type { SceneObject } from "@/domain/entities/SceneObject";

export class SceneExportService {
  public static createJson(objects: readonly SceneObject[], selectedObjectId: string | null): string { return SceneSerializer.serialize(objects, selectedObjectId); }

  public static downloadJson(objects: readonly SceneObject[], selectedObjectId: string | null): void {
    if (typeof document === "undefined") throw new Error("Scene downloads are only available in a browser.");
    const blob = new Blob([this.createJson(objects, selectedObjectId)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `shapeforge-scene-${timestamp()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}

function timestamp(): string { return new Date().toISOString().replace(/[:.]/g, "-"); }

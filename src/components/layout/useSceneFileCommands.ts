"use client";

import { useCallback, useRef, useState } from "react";
import { MAX_SCENE_SERIALIZED_BYTES, SceneSerializer, type SceneDocument } from "@/domain/entities/SceneDocument";
import { SceneExportService } from "@/domain/services/SceneExportService";
import type { SceneObject } from "@/domain/entities/SceneObject";
import type { SceneExportHandle } from "@/features/configurator/components/viewport/SceneExportBridge";

export interface SceneFileMessage {
  severity: "success" | "error";
  text: string;
}

export function useSceneFileCommands({ objects, selectedObjectId, importScene, viewportRef }: Readonly<{
  objects: readonly SceneObject[];
  selectedObjectId: string | null;
  importScene: (document: SceneDocument) => void;
  viewportRef: React.RefObject<SceneExportHandle | null>;
}>) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<SceneDocument | null>(null);
  const [message, setMessage] = useState<SceneFileMessage | null>(null);
  const [exportInProgress, setExportInProgress] = useState(false);

  const saveJson = useCallback(() => {
    try {
      SceneExportService.downloadJson(objects, selectedObjectId);
      setMessage({ severity: "success", text: "Scene JSON exported." });
    } catch (error) {
      setMessage({ severity: "error", text: error instanceof Error ? error.message : "JSON export failed." });
    }
  }, [objects, selectedObjectId]);

  const runViewportExport = useCallback(async (exporter: (handle: SceneExportHandle) => Promise<void>, successMessage: string, errorMessage: string) => {
    if (exportInProgress) return;
    const handle = viewportRef.current;
    if (!handle) {
      setMessage({ severity: "error", text: "The 3D viewport is not ready for export." });
      return;
    }
    setExportInProgress(true);
    try {
      await exporter(handle);
      setMessage({ severity: "success", text: successMessage });
    } catch (error) {
      setMessage({ severity: "error", text: error instanceof Error ? error.message : errorMessage });
    } finally {
      setExportInProgress(false);
    }
  }, [exportInProgress, viewportRef]);

  const exportPng = useCallback(() => runViewportExport((handle) => handle.exportPng(objects), "PNG image exported.", "PNG export failed."), [objects, runViewportExport]);
  const exportGlb = useCallback(() => runViewportExport((handle) => handle.exportGlb(objects), "GLB model exported.", "GLB export failed."), [objects, runViewportExport]);

  const handleImportFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_SCENE_SERIALIZED_BYTES) {
      setMessage({ severity: "error", text: `Scene files must be smaller than ${MAX_SCENE_SERIALIZED_BYTES / (1024 * 1024)} MB.` });
      return;
    }
    try {
      setPendingImport(SceneSerializer.deserialize(await file.text()));
    } catch (error) {
      setMessage({ severity: "error", text: error instanceof Error ? error.message : "Scene file could not be imported." });
    }
  }, []);

  const confirmImport = useCallback(() => {
    if (!pendingImport) return;
    try {
      importScene(pendingImport);
      setPendingImport(null);
      setMessage({ severity: "success", text: "Scene imported." });
    } catch (error) {
      setMessage({ severity: "error", text: error instanceof Error ? error.message : "Scene file could not be imported." });
    }
  }, [importScene, pendingImport]);

  return {
    fileInputRef,
    pendingImport,
    message,
    exportInProgress,
    saveJson,
    exportPng,
    exportGlb,
    handleImportFile,
    confirmImport,
    cancelImport: useCallback(() => setPendingImport(null), []),
    clearMessage: useCallback(() => setMessage(null), []),
  };
}

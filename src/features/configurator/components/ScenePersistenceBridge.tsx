"use client";

import { useEffect } from "react";
import { createSceneAutosaveController, ScenePersistenceService } from "@/domain/services/ScenePersistenceService";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

const SAVE_DELAY_MS = 450;

export function ScenePersistenceBridge() {
  useEffect(() => {
    const controller = createSceneAutosaveController({
      delayMs: SAVE_DELAY_MS,
      save: ({ sceneObjects, selectedObjectId }) => ScenePersistenceService.write(sceneObjects, selectedObjectId),
      onSaving: () => useConfiguratorStore.getState().setPersistenceStatus("saving"),
      onComplete: (result) => {
        const state = useConfiguratorStore.getState();
        state.setPersistenceStatus(result.success ? "saved" : result.error.includes("unavailable") ? "storage-unavailable" : "save-failed", result.success ? null : result.error);
      },
    });
    const unsubscribe = useConfiguratorStore.subscribe((state, previous) => {
      if (!state.hasHydrated || !previous.hasHydrated || (state.sceneObjects === previous.sceneObjects && state.selectedObjectId === previous.selectedObjectId)) return;
      controller.schedule({ sceneObjects: state.sceneObjects, selectedObjectId: state.selectedObjectId });
    });
    const flushWhenHidden = () => { if (document.visibilityState === "hidden") controller.flush(); };
    const flushOnPageHide = () => controller.flush();
    document.addEventListener("visibilitychange", flushWhenHidden);
    window.addEventListener("pagehide", flushOnPageHide);
    useConfiguratorStore.getState().restorePersistedScene();
    return () => {
      document.removeEventListener("visibilitychange", flushWhenHidden);
      window.removeEventListener("pagehide", flushOnPageHide);
      unsubscribe();
      controller.dispose();
    };
  }, []);
  return null;
}

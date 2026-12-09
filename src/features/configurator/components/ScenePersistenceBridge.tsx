"use client";

import { useEffect } from "react";
import { ScenePersistenceService } from "@/domain/services/ScenePersistenceService";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

const SAVE_DELAY_MS = 450;

export function ScenePersistenceBridge() {
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useConfiguratorStore.subscribe((state, previous) => {
      if (!state.hasHydrated || !previous.hasHydrated || (state.sceneObjects === previous.sceneObjects && state.selectedObjectId === previous.selectedObjectId)) return;
      if (timeout) clearTimeout(timeout);
      state.setPersistenceStatus("saving");
      timeout = setTimeout(() => {
        const current = useConfiguratorStore.getState();
        const result = ScenePersistenceService.write(current.sceneObjects, current.selectedObjectId);
        current.setPersistenceStatus(result.success ? "saved" : result.error.includes("unavailable") ? "storage-unavailable" : "save-failed", result.success ? null : result.error);
      }, SAVE_DELAY_MS);
    });
    useConfiguratorStore.getState().restorePersistedScene();
    return () => { if (timeout) clearTimeout(timeout); unsubscribe(); };
  }, []);
  return null;
}

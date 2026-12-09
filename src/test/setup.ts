import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  window.localStorage.clear();
  useConfiguratorStore.getState().resetScene();
  useConfiguratorStore.setState({ hasHydrated: false, persistenceStatus: "restoring", persistenceError: null });
});

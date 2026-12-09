import { StrictMode } from "react";
import { act, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { SceneSerializer } from "@/domain/entities/SceneDocument";
import { SCENE_STORAGE_KEY } from "@/domain/services/ScenePersistenceService";
import { ScenePersistenceBridge } from "@/features/configurator/components/ScenePersistenceBridge";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

describe("ScenePersistenceBridge integration", () => {
  it("restores existing scenes in Strict Mode before saving changes", () => {
    const store = useConfiguratorStore.getState();
    store.addObject(GeometryType.Cylinder);
    const saved = SceneSerializer.serialize(useConfiguratorStore.getState().sceneObjects, useConfiguratorStore.getState().selectedObjectId);
    window.localStorage.setItem(SCENE_STORAGE_KEY, saved);
    store.resetScene();

    render(<StrictMode><ScenePersistenceBridge /></StrictMode>);
    expect(useConfiguratorStore.getState().hasHydrated).toBe(true);
    expect(useConfiguratorStore.getState().sceneObjects[1].geometry.parameters.type).toBe(GeometryType.Cylinder);
    expect(window.localStorage.getItem(SCENE_STORAGE_KEY)).toBe(saved);
  });

  it("debounces changes and flushes the latest scene on pagehide", () => {
    vi.useFakeTimers();
    render(<ScenePersistenceBridge />);
    const store = useConfiguratorStore.getState();
    act(() => { store.addObject(GeometryType.Sphere); });
    act(() => { vi.advanceTimersByTime(449); });
    expect(JSON.parse(window.localStorage.getItem(SCENE_STORAGE_KEY) ?? "{}").scene?.objects).toBeUndefined();
    act(() => { vi.advanceTimersByTime(1); });
    expect(JSON.parse(window.localStorage.getItem(SCENE_STORAGE_KEY) ?? "{}").scene.objects).toHaveLength(2);

    act(() => { store.addObject(GeometryType.Cone); window.dispatchEvent(new Event("pagehide")); });
    expect(JSON.parse(window.localStorage.getItem(SCENE_STORAGE_KEY) ?? "{}").scene.objects).toHaveLength(3);
  });

  it("flushes on unmount and removes lifecycle listeners", () => {
    const removeDocumentListener = vi.spyOn(document, "removeEventListener");
    const removeWindowListener = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<ScenePersistenceBridge />);
    act(() => { useConfiguratorStore.getState().addObject(GeometryType.Sphere); });
    unmount();
    expect(JSON.parse(window.localStorage.getItem(SCENE_STORAGE_KEY) ?? "{}").scene.objects).toHaveLength(2);
    expect(removeDocumentListener.mock.calls.some(([type]) => type === "visibilitychange")).toBe(true);
    expect(removeWindowListener.mock.calls.some(([type]) => type === "pagehide")).toBe(true);
  });
});

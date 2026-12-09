import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { SceneObjectsPanel } from "@/features/configurator/components/SceneObjectsPanel";
import { ObjectTransformPanel } from "@/features/configurator/components/ObjectTransformPanel";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

describe("configurator component integration", () => {
  it("selects and deletes objects while keeping a valid selection", () => {
    const store = useConfiguratorStore.getState();
    store.addObject(GeometryType.Sphere);
    render(<SceneObjectsPanel />);

    fireEvent.click(screen.getByText("Sphere 2"));
    expect(useConfiguratorStore.getState().selectedObjectId).toBe("scene-object-2");
    fireEvent.click(screen.getByRole("button", { name: "Delete Sphere 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(useConfiguratorStore.getState().selectedObjectId).toBe("scene-object-1");
    expect(useConfiguratorStore.getState().sceneObjects).toHaveLength(1);
  });

  it("updates only the selected object's transform and rejects invalid values", async () => {
    const store = useConfiguratorStore.getState();
    store.addObject(GeometryType.Sphere);
    const firstObject = useConfiguratorStore.getState().sceneObjects[0];
    render(<ObjectTransformPanel />);

    const positionX = screen.getAllByRole("spinbutton", { name: "X" })[0];
    fireEvent.change(positionX, { target: { value: "3.5" } });
    fireEvent.blur(positionX);
    expect(useConfiguratorStore.getState().sceneObjects[1].position[0]).toBe(3.5);
    expect(useConfiguratorStore.getState().sceneObjects[0]).toBe(firstObject);

    fireEvent.change(positionX, { target: { value: "999" } });
    fireEvent.blur(positionX);
    await waitFor(() => expect(screen.getByText("Position must be between -20 and 20.")).toBeTruthy());
    expect(useConfiguratorStore.getState().sceneObjects[1].position[0]).toBe(3.5);
  });
});

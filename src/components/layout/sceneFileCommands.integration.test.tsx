import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { SceneSerializer } from "@/domain/entities/SceneDocument";
import { createDefaultSceneObject } from "@/domain/entities/SceneObject";
import { SceneExportService } from "@/domain/services/SceneExportService";
import type { SceneExportHandle } from "@/features/configurator/components/viewport/SceneExportBridge";
import { SceneFileActions } from "@/components/layout/SceneFileActions";
import { ImportSceneDialog } from "@/components/layout/ImportSceneDialog";
import { useSceneFileCommands } from "@/components/layout/useSceneFileCommands";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

function Harness({ exportHandle }: Readonly<{ exportHandle: SceneExportHandle }>) {
  const objects = useConfiguratorStore((state) => state.sceneObjects);
  const selectedObjectId = useConfiguratorStore((state) => state.selectedObjectId);
  const importScene = useConfiguratorStore((state) => state.importScene);
  const viewportRef = useRef<SceneExportHandle | null>(exportHandle);
  const commands = useSceneFileCommands({ objects, selectedObjectId, importScene, viewportRef });
  return <>
    <SceneFileActions fileInputRef={commands.fileInputRef} exportInProgress={commands.exportInProgress} onSaveJson={commands.saveJson} onOpenFile={commands.handleImportFile} onExportPng={commands.exportPng} onExportGlb={commands.exportGlb} />
    <ImportSceneDialog document={commands.pendingImport} objectCount={objects.length} onCancel={commands.cancelImport} onConfirm={commands.confirmImport} />
    <div role="status">{commands.message?.text}</div>
  </>;
}

function resolvedExportHandle(): SceneExportHandle {
  return { exportPng: vi.fn().mockResolvedValue(undefined), exportGlb: vi.fn().mockResolvedValue(undefined) };
}

describe("scene file command integration", () => {
  it("reports JSON export success and failure consistently", async () => {
    const download = vi.spyOn(SceneExportService, "downloadJson").mockImplementation(() => undefined);
    render(<Harness exportHandle={resolvedExportHandle()} />);
    fireEvent.click(screen.getByRole("button", { name: "Scene files" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Save Scene/ }));
    expect(download).toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toContain("Scene JSON exported.");

    download.mockImplementation(() => { throw new Error("download failed"); });
    fireEvent.click(screen.getByRole("button", { name: "Scene files" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Save Scene/ }));
    expect(screen.getByRole("status").textContent).toContain("download failed");
  });

  it("handles PNG and GLB success while preventing duplicate exports", async () => {
    let resolvePng: (() => void) | undefined;
    const exportPng = vi.fn(() => new Promise<void>((resolve) => { resolvePng = resolve; }));
    const exportGlb = vi.fn().mockResolvedValue(undefined);
    const rendered = render(<Harness exportHandle={{ exportPng, exportGlb }} />);
    fireEvent.click(screen.getByRole("button", { name: "Scene files" }));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Export Image/ })).toBeTruthy());
    fireEvent.click(screen.getByRole("menuitem", { name: /Export Image/ }));
    expect(exportPng).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Scene files" }));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Export Image/ }).hasAttribute("aria-disabled")).toBe(true));
    fireEvent.click(screen.getByRole("menuitem", { name: /Export Image/ }));
    expect(exportPng).toHaveBeenCalledTimes(1);
    resolvePng?.();
    await waitFor(() => expect(document.querySelector('[role="status"]')?.textContent).toContain("PNG image exported."));
    rendered.unmount();
    render(<Harness exportHandle={{ exportPng: vi.fn().mockResolvedValue(undefined), exportGlb }} />);
    fireEvent.click(screen.getByRole("button", { name: "Scene files" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Export 3D Model/ }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("GLB model exported."));
    expect(exportGlb).toHaveBeenCalledTimes(1);
  });

  it("supports import cancellation, confirmation, and invalid-file feedback", async () => {
    const imported = { ...createDefaultSceneObject(), id: "imported-object", name: "Imported object" };
    const file = { size: 100, text: () => Promise.resolve(SceneSerializer.serialize([imported], imported.id)) } as unknown as File;
    render(<Harness exportHandle={resolvedExportHandle()} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(screen.getByText("Replace current scene?")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(useConfiguratorStore.getState().sceneObjects[0].name).toBe("Box");

    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(screen.getByText("Replace current scene?")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Import scene" }));
    expect(useConfiguratorStore.getState().sceneObjects[0].name).toBe("Imported object");

    const invalidFile = { size: 7, text: () => Promise.resolve("invalid") } as unknown as File;
    fireEvent.change(input, { target: { files: [invalidFile] } });
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("not valid JSON"));
  });
});

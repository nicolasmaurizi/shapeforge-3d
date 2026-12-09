"use client";

import { useRef, useState } from "react";
import { Alert, Box, Divider, Paper, Snackbar, Stack, Typography } from "@mui/material";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import TuneRounded from "@mui/icons-material/TuneRounded";
import { useThemeMode } from "@/theme/ThemeRegistry";
import { SceneViewport } from "@/features/configurator/components/viewport/SceneViewport";
import { GeometrySelector } from "@/features/configurator/components/GeometrySelector";
import { GeometryDimensionsPanel } from "@/features/configurator/components/GeometryDimensionsPanel";
import { MaterialConfigurationPanel } from "@/features/configurator/components/MaterialConfigurationPanel";
import { ObjectTransformPanel } from "@/features/configurator/components/ObjectTransformPanel";
import { ObjectInspector } from "@/features/configurator/components/ObjectInspector";
import { SceneObjectsPanel } from "@/features/configurator/components/SceneObjectsPanel";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { ScenePersistenceBridge } from "@/features/configurator/components/ScenePersistenceBridge";
import type { SceneExportHandle } from "@/features/configurator/components/viewport/SceneExportBridge";
import { ApplicationToolbar } from "./ApplicationToolbar";
import { ImportSceneDialog } from "./ImportSceneDialog";
import { SceneSectionNavigation, type SceneSection } from "./SceneSectionNavigation";
import { useSceneFileCommands } from "./useSceneFileCommands";

function Panel({ title, icon, children }: Readonly<{ title: string; icon: React.ReactNode; children: React.ReactNode }>) {
  return <Paper component="section" variant="outlined" sx={{ p: 2, borderColor: "divider" }}><Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>{icon}<Typography variant="subtitle2">{title}</Typography></Stack>{children}</Paper>;
}

export function AppShell() {
  const { mode, toggleMode } = useThemeMode();
  const [activeSection, setActiveSection] = useState<SceneSection>("Geometry");
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const objectCount = useConfiguratorStore((state) => state.sceneObjects.length);
  const objects = useConfiguratorStore((state) => state.sceneObjects);
  const selectedObjectId = useConfiguratorStore((state) => state.selectedObjectId);
  const importScene = useConfiguratorStore((state) => state.importScene);
  const persistenceStatus = useConfiguratorStore((state) => state.persistenceStatus);
  const persistenceError = useConfiguratorStore((state) => state.persistenceError);
  const viewportRef = useRef<SceneExportHandle>(null);
  const fileCommands = useSceneFileCommands({ objects, selectedObjectId, importScene, viewportRef });

  return <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
    <ApplicationToolbar mode={mode} toggleMode={toggleMode} persistenceStatus={persistenceStatus} persistenceError={persistenceError} fileActions={{ fileInputRef: fileCommands.fileInputRef, exportInProgress: fileCommands.exportInProgress, onSaveJson: fileCommands.saveJson, onOpenFile: fileCommands.handleImportFile, onExportPng: fileCommands.exportPng, onExportGlb: fileCommands.exportGlb }} />
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "244px minmax(0, 1fr) 260px" }, flex: 1, minWidth: 0 }}>
      <Box component="aside" sx={{ p: 2, minWidth: 0, overflowX: "hidden", borderRight: { md: 1 }, borderBottom: { xs: 1, md: 0 }, borderColor: "divider" }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>Configuration</Typography>
        <SceneObjectsPanel />
        <Divider sx={{ my: 2 }} />
        <SceneSectionNavigation activeSection={activeSection} onChange={setActiveSection} />
        <Divider sx={{ my: 2 }} />
        {activeSection === "Geometry" ? <GeometrySelector /> : activeSection === "Dimensions" ? <GeometryDimensionsPanel /> : activeSection === "Materials" ? <MaterialConfigurationPanel /> : <ObjectTransformPanel />}
      </Box>
      <Box component="main" sx={{ p: { xs: 1, sm: 2, md: 3 }, minWidth: 0, minHeight: 520, display: "grid", background: "radial-gradient(circle at center, rgba(76,157,255,0.08), transparent 50%)" }}>
        <SceneViewport ref={viewportRef} />
      </Box>
      <Box component="aside" sx={{ p: 2, minWidth: 0, overflowX: "hidden", borderLeft: { md: 1 }, borderTop: { xs: 1, md: 0 }, borderColor: "divider" }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>Inspector</Typography>
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          <Panel title="Object properties" icon={<TuneRounded fontSize="small" color="primary" />}><ObjectInspector /></Panel>
          <Panel title="Scene information" icon={<InfoOutlined fontSize="small" color="primary" />}><Stack spacing={1}><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Objects</Typography><Typography variant="caption">{objectCount}</Typography></Stack><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Active</Typography><Typography variant="caption">{sceneObject?.name ?? "None"}</Typography></Stack><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Status</Typography><Typography variant="caption" color="success.main">Ready</Typography></Stack></Stack></Panel>
        </Stack>
      </Box>
    </Box>
    <ScenePersistenceBridge />
    <ImportSceneDialog document={fileCommands.pendingImport} objectCount={objectCount} onCancel={fileCommands.cancelImport} onConfirm={fileCommands.confirmImport} />
    <Snackbar open={Boolean(fileCommands.message)} autoHideDuration={5000} onClose={fileCommands.clearMessage}><Alert severity={fileCommands.message?.severity ?? "error"} onClose={fileCommands.clearMessage}>{fileCommands.message?.text}</Alert></Snackbar>
  </Box>;
}

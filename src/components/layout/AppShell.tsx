"use client";

import { useRef, useState } from "react";
import { Alert, AppBar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, Menu, MenuItem, Paper, Snackbar, Stack, Toolbar, Tooltip, Typography } from "@mui/material";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import { useThemeMode } from "@/theme/ThemeRegistry";
import { SceneViewport } from "@/features/configurator/components/viewport/SceneViewport";
import { GeometrySelector } from "@/features/configurator/components/GeometrySelector";
import { GeometryDimensionsPanel } from "@/features/configurator/components/GeometryDimensionsPanel";
import { MaterialConfigurationPanel } from "@/features/configurator/components/MaterialConfigurationPanel";
import { ObjectTransformPanel } from "@/features/configurator/components/ObjectTransformPanel";
import { ObjectInspector } from "@/features/configurator/components/ObjectInspector";
import { SceneObjectsPanel } from "@/features/configurator/components/SceneObjectsPanel";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { MAX_SCENE_SERIALIZED_BYTES, SceneSerializer, type SceneDocument } from "@/domain/entities/SceneDocument";
import { SceneExportService } from "@/domain/services/SceneExportService";
import { ScenePersistenceBridge } from "@/features/configurator/components/ScenePersistenceBridge";
import type { SceneExportHandle } from "@/features/configurator/components/viewport/SceneExportBridge";

const sections = ["Geometry", "Dimensions", "Materials", "Transformations"];

function Panel({ title, icon, children }: Readonly<{ title: string; icon: React.ReactNode; children: React.ReactNode }>) {
  return <Paper component="section" variant="outlined" sx={{ p: 2, borderColor: "divider" }}><Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>{icon}<Typography variant="subtitle2">{title}</Typography></Stack>{children}</Paper>;
}

export function AppShell() {
  const { mode, toggleMode } = useThemeMode();
  const [activeSection, setActiveSection] = useState("Geometry");
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const objectCount = useConfiguratorStore((state) => state.sceneObjects.length);
  const objects = useConfiguratorStore((state) => state.sceneObjects);
  const selectedObjectId = useConfiguratorStore((state) => state.selectedObjectId);
  const importScene = useConfiguratorStore((state) => state.importScene);
  const persistenceStatus = useConfiguratorStore((state) => state.persistenceStatus);
  const persistenceError = useConfiguratorStore((state) => state.persistenceError);
  const viewportRef = useRef<SceneExportHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileMenuAnchor, setFileMenuAnchor] = useState<null | HTMLElement>(null);
  const [pendingImport, setPendingImport] = useState<SceneDocument | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_SCENE_SERIALIZED_BYTES) { setMessage(`Scene files must be smaller than ${MAX_SCENE_SERIALIZED_BYTES / (1024 * 1024)} MB.`); return; }
    try { setPendingImport(SceneSerializer.deserialize(await file.text())); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Scene file could not be imported."); }
  };

  return <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
      <Toolbar sx={{ minHeight: 68, px: { xs: 2, md: 3 }, flexWrap: "wrap", gap: 1 }}>
        <Stack direction="row" spacing={1.5} sx={{ flexGrow: 1, alignItems: "center" }}>
          <Box sx={{ width: 34, height: 34, display: "grid", placeItems: "center", bgcolor: "primary.main", borderRadius: 1.5, color: "#08111c" }}><ViewInArRoundedIcon /></Box>
          <Box><Typography variant="h6" sx={{ lineHeight: 1 }}>ShapeForge <Box component="span" sx={{ color: "primary.main" }}>3D</Box></Typography><Typography variant="caption" color="text.secondary">OBJECT CONFIGURATOR</Typography></Box>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <Tooltip title={persistenceError ?? "Local scene persistence status"}><Chip label={persistenceStatus === "saving" ? "Saving…" : persistenceStatus === "saved" ? "Saved locally" : persistenceStatus === "storage-unavailable" ? "Storage unavailable" : persistenceStatus === "restore-failed" ? "Restore failed" : persistenceStatus === "save-failed" ? "Save failed" : "Restoring…"} size="small" variant="outlined" color={persistenceStatus === "saved" ? "success" : persistenceStatus === "saving" ? "primary" : "warning"} /></Tooltip>
          <Button startIcon={<SaveRoundedIcon />} onClick={(event) => setFileMenuAnchor(event.currentTarget)} color="inherit">Scene files</Button>
          <Menu anchorEl={fileMenuAnchor} open={Boolean(fileMenuAnchor)} onClose={() => setFileMenuAnchor(null)}>
            <MenuItem onClick={() => { SceneExportService.downloadJson(objects, selectedObjectId); setFileMenuAnchor(null); }}><SaveRoundedIcon fontSize="small" sx={{ mr: 1 }} />Save Scene (JSON)</MenuItem>
            <MenuItem onClick={() => { fileInputRef.current?.click(); setFileMenuAnchor(null); }}><FolderOpenRoundedIcon fontSize="small" sx={{ mr: 1 }} />Open Scene (JSON)</MenuItem>
            <MenuItem onClick={async () => { setFileMenuAnchor(null); try { await viewportRef.current?.exportPng(objects); } catch (error) { setMessage(error instanceof Error ? error.message : "PNG export failed."); } }}><ImageRoundedIcon fontSize="small" sx={{ mr: 1 }} />Export Image (PNG)</MenuItem>
            <MenuItem onClick={async () => { setFileMenuAnchor(null); try { await viewportRef.current?.exportGlb(objects); } catch (error) { setMessage(error instanceof Error ? error.message : "GLB export failed."); } }}><ViewInArRoundedIcon fontSize="small" sx={{ mr: 1 }} />Export 3D Model (GLB)</MenuItem>
          </Menu>
          <input ref={fileInputRef} hidden type="file" accept=".json,application/json" onChange={(event) => { void handleImportFile(event.target.files?.[0]); event.target.value = ""; }} />
          <Tooltip title={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}><IconButton aria-label="Toggle color theme" onClick={toggleMode} color="inherit">{mode === "dark" ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}</IconButton></Tooltip>
          <Button sx={{ display: { xs: "none", sm: "inline-flex" } }} startIcon={<InfoOutlinedIcon />} color="inherit">About</Button>
        </Stack>
      </Toolbar>
    </AppBar>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "244px minmax(0, 1fr) 260px" }, flex: 1, minWidth: 0 }}>
      <Box component="aside" sx={{ p: 2, minWidth: 0, overflowX: "hidden", borderRight: { md: 1 }, borderBottom: { xs: 1, md: 0 }, borderColor: "divider" }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>Configuration</Typography>
        <SceneObjectsPanel />
        <Divider sx={{ my: 2 }} />
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>{sections.map((section) => <Button key={section} onClick={() => setActiveSection(section)} variant={activeSection === section ? "contained" : "text"} color={activeSection === section ? "primary" : "inherit"} sx={{ justifyContent: "flex-start", py: 1.25 }}>{section}</Button>)}</Stack>
        <Divider sx={{ my: 2 }} />
        {activeSection === "Geometry" ? <GeometrySelector /> : activeSection === "Dimensions" ? <GeometryDimensionsPanel /> : activeSection === "Materials" ? <MaterialConfigurationPanel /> : <ObjectTransformPanel />}
      </Box>
      <Box component="main" sx={{ p: { xs: 1, sm: 2, md: 3 }, minWidth: 0, minHeight: 520, display: "grid", background: "radial-gradient(circle at center, rgba(76,157,255,0.08), transparent 50%)" }}>
        <SceneViewport ref={viewportRef} />
      </Box>
      <Box component="aside" sx={{ p: 2, minWidth: 0, overflowX: "hidden", borderLeft: { md: 1 }, borderTop: { xs: 1, md: 0 }, borderColor: "divider" }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>Inspector</Typography>
        <Stack spacing={1.5} sx={{ mt: 1.5 }}><Panel title="Object properties" icon={<TuneRoundedIcon fontSize="small" color="primary" />}><ObjectInspector /></Panel><Panel title="Scene information" icon={<InfoOutlinedIcon fontSize="small" color="primary" />}><Stack spacing={1}><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Objects</Typography><Typography variant="caption">{objectCount}</Typography></Stack><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Active</Typography><Typography variant="caption">{sceneObject?.name ?? "None"}</Typography></Stack><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Status</Typography><Typography variant="caption" color="success.main">Ready</Typography></Stack></Stack></Panel><Panel title="Export" icon={<ViewInArRoundedIcon fontSize="small" color="primary" />}><Button fullWidth disabled variant="outlined">Export scene</Button></Panel></Stack>
      </Box>
    </Box>
    <ScenePersistenceBridge />
    <Dialog open={Boolean(pendingImport)} onClose={() => setPendingImport(null)}><DialogTitle>Replace current scene?</DialogTitle><DialogContent><Typography variant="body2">Importing this file will replace the current {objectCount}-object scene.</Typography></DialogContent><DialogActions><Button onClick={() => setPendingImport(null)}>Cancel</Button><Button onClick={() => { if (pendingImport) importScene(pendingImport); setPendingImport(null); }}>Import scene</Button></DialogActions></Dialog>
    <Snackbar open={Boolean(message)} autoHideDuration={5000} onClose={() => setMessage(null)}><Alert severity="error" onClose={() => setMessage(null)}>{message}</Alert></Snackbar>
  </Box>;
}

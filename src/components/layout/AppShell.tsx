"use client";

import { useState } from "react";
import { AppBar, Box, Button, Chip, Divider, IconButton, Paper, Stack, Toolbar, Tooltip, Typography } from "@mui/material";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useThemeMode } from "@/theme/ThemeRegistry";
import { SceneViewport } from "@/features/configurator/components/viewport/SceneViewport";
import { GeometrySelector } from "@/features/configurator/components/GeometrySelector";
import { GeometryDimensionsPanel } from "@/features/configurator/components/GeometryDimensionsPanel";
import { MaterialConfigurationPanel } from "@/features/configurator/components/MaterialConfigurationPanel";
import { ObjectTransformPanel } from "@/features/configurator/components/ObjectTransformPanel";
import { ObjectInspector } from "@/features/configurator/components/ObjectInspector";
import { SceneObjectsPanel } from "@/features/configurator/components/SceneObjectsPanel";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

const sections = ["Geometry", "Dimensions", "Materials", "Transformations"];

function Panel({ title, icon, children }: Readonly<{ title: string; icon: React.ReactNode; children: React.ReactNode }>) {
  return <Paper component="section" variant="outlined" sx={{ p: 2, borderColor: "divider" }}><Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>{icon}<Typography variant="subtitle2">{title}</Typography></Stack>{children}</Paper>;
}

export function AppShell() {
  const { mode, toggleMode } = useThemeMode();
  const [activeSection, setActiveSection] = useState("Geometry");
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const objectCount = useConfiguratorStore((state) => state.sceneObjects.length);

  return <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
      <Toolbar sx={{ minHeight: 68, px: { xs: 2, md: 3 } }}>
        <Stack direction="row" spacing={1.5} sx={{ flexGrow: 1, alignItems: "center" }}>
          <Box sx={{ width: 34, height: 34, display: "grid", placeItems: "center", bgcolor: "primary.main", borderRadius: 1.5, color: "#08111c" }}><ViewInArRoundedIcon /></Box>
          <Box><Typography variant="h6" sx={{ lineHeight: 1 }}>ShapeForge <Box component="span" sx={{ color: "primary.main" }}>3D</Box></Typography><Typography variant="caption" color="text.secondary">OBJECT CONFIGURATOR</Typography></Box>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Chip label="Foundation" size="small" variant="outlined" color="primary" />
          <Tooltip title={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}><IconButton aria-label="Toggle color theme" onClick={toggleMode} color="inherit">{mode === "dark" ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}</IconButton></Tooltip>
          <Button sx={{ display: { xs: "none", sm: "inline-flex" } }} startIcon={<InfoOutlinedIcon />} color="inherit">About</Button>
        </Stack>
      </Toolbar>
    </AppBar>
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "244px minmax(0, 1fr) 260px" }, flex: 1 }}>
      <Box component="aside" sx={{ p: 2, borderRight: { md: 1 }, borderBottom: { xs: 1, md: 0 }, borderColor: "divider" }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>Configuration</Typography>
        <SceneObjectsPanel />
        <Divider sx={{ my: 2 }} />
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>{sections.map((section) => <Button key={section} onClick={() => setActiveSection(section)} variant={activeSection === section ? "contained" : "text"} color={activeSection === section ? "primary" : "inherit"} sx={{ justifyContent: "flex-start", py: 1.25 }}>{section}</Button>)}</Stack>
        <Divider sx={{ my: 2 }} />
        {activeSection === "Geometry" ? <GeometrySelector /> : activeSection === "Dimensions" ? <GeometryDimensionsPanel /> : activeSection === "Materials" ? <MaterialConfigurationPanel /> : <ObjectTransformPanel />}
      </Box>
      <Box component="main" sx={{ p: { xs: 2, md: 3 }, minHeight: 520, display: "grid", background: "radial-gradient(circle at center, rgba(76,157,255,0.08), transparent 50%)" }}>
        <SceneViewport />
      </Box>
      <Box component="aside" sx={{ p: 2, borderLeft: { md: 1 }, borderTop: { xs: 1, md: 0 }, borderColor: "divider" }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1.5 }}>Inspector</Typography>
        <Stack spacing={1.5} sx={{ mt: 1.5 }}><Panel title="Object properties" icon={<TuneRoundedIcon fontSize="small" color="primary" />}><ObjectInspector /></Panel><Panel title="Scene information" icon={<InfoOutlinedIcon fontSize="small" color="primary" />}><Stack spacing={1}><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Objects</Typography><Typography variant="caption">{objectCount}</Typography></Stack><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Active</Typography><Typography variant="caption">{sceneObject?.name ?? "None"}</Typography></Stack><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography variant="caption" color="text.secondary">Status</Typography><Typography variant="caption" color="success.main">Ready</Typography></Stack></Stack></Panel><Panel title="Export" icon={<ViewInArRoundedIcon fontSize="small" color="primary" />}><Button fullWidth disabled variant="outlined">Export scene</Button></Panel></Stack>
      </Box>
    </Box>
  </Box>;
}

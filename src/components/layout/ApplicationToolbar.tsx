"use client";

import { AppBar, Box, Button, IconButton, Stack, Toolbar, Tooltip, Typography } from "@mui/material";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import type { PaletteMode } from "@mui/material";
import { PersistenceStatusChip } from "./PersistenceStatusChip";
import { SceneFileActions } from "./SceneFileActions";

export function ApplicationToolbar({ mode, toggleMode, persistenceStatus, persistenceError, fileActions }: Readonly<{
  mode: PaletteMode;
  toggleMode: () => void;
  persistenceStatus: Parameters<typeof PersistenceStatusChip>[0]["status"];
  persistenceError: string | null;
  fileActions: React.ComponentProps<typeof SceneFileActions>;
}>) {
  return <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
    <Toolbar sx={{ minHeight: 68, px: { xs: 2, md: 3 }, flexWrap: "wrap", gap: 1 }}>
      <Stack direction="row" spacing={1.5} sx={{ flexGrow: 1, alignItems: "center" }}>
        <Box sx={{ width: 34, height: 34, display: "grid", placeItems: "center", bgcolor: "primary.main", borderRadius: 1.5, color: "#08111c" }}><ViewInArRoundedIcon /></Box>
        <Box><Typography variant="h6" sx={{ lineHeight: 1 }}>ShapeForge <Box component="span" sx={{ color: "primary.main" }}>3D</Box></Typography><Typography variant="caption" color="text.secondary">OBJECT CONFIGURATOR</Typography></Box>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
        <PersistenceStatusChip status={persistenceStatus} error={persistenceError} />
        <SceneFileActions {...fileActions} />
        <Tooltip title={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}><IconButton aria-label="Toggle color theme" onClick={toggleMode} color="inherit">{mode === "dark" ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}</IconButton></Tooltip>
        <Button sx={{ display: { xs: "none", sm: "inline-flex" } }} startIcon={<InfoOutlinedIcon />} color="inherit">About</Button>
      </Stack>
    </Toolbar>
  </AppBar>;
}

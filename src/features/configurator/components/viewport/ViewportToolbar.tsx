"use client";

import { IconButton, Stack, Tooltip, Typography } from "@mui/material";
import Grid4x4RoundedIcon from "@mui/icons-material/Grid4x4Rounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import OpenWithRoundedIcon from "@mui/icons-material/OpenWithRounded";
import Rotate90DegreesCcwRoundedIcon from "@mui/icons-material/Rotate90DegreesCcwRounded";
import OpenInFullRoundedIcon from "@mui/icons-material/OpenInFullRounded";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import type { CameraControllerHandle } from "./CameraControls";

export function ViewportToolbar({ cameraController }: Readonly<{ cameraController: React.RefObject<CameraControllerHandle | null> }>) {
  const gridVisible = useConfiguratorStore((state) => state.gridVisible);
  const axesVisible = useConfiguratorStore((state) => state.axesVisible);
  const setGridVisible = useConfiguratorStore((state) => state.setGridVisible);
  const setAxesVisible = useConfiguratorStore((state) => state.setAxesVisible);
  const transformMode = useConfiguratorStore((state) => state.transformMode);
  const transformSpace = useConfiguratorStore((state) => state.transformSpace);
  const setTransformMode = useConfiguratorStore((state) => state.setTransformMode);
  const setTransformSpace = useConfiguratorStore((state) => state.setTransformSpace);

  return (
    <Stack direction="row" spacing={0.5} sx={{ position: "absolute", top: 12, right: 12, zIndex: 1, p: 0.5, border: 1, borderColor: "divider", borderRadius: 1.5, bgcolor: "background.paper", boxShadow: 3 }}>
      <Tooltip title="Reset camera"><IconButton aria-label="Reset camera" size="small" onClick={() => cameraController.current?.reset()}><RefreshRoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title="Translate"><IconButton aria-label="Translate mode" size="small" color={transformMode === "translate" ? "primary" : "default"} onClick={() => setTransformMode("translate")}><OpenWithRoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title="Rotate"><IconButton aria-label="Rotate mode" size="small" color={transformMode === "rotate" ? "primary" : "default"} onClick={() => setTransformMode("rotate")}><Rotate90DegreesCcwRoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title="Scale"><IconButton aria-label="Scale mode" size="small" color={transformMode === "scale" ? "primary" : "default"} onClick={() => setTransformMode("scale")}><OpenInFullRoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title={`Use ${transformSpace === "world" ? "local" : "world"} space`}><IconButton aria-label={`Switch to ${transformSpace === "world" ? "local" : "world"} space`} size="small" color="primary" onClick={() => setTransformSpace(transformSpace === "world" ? "local" : "world")}><Typography variant="caption" sx={{ fontWeight: 700, lineHeight: 1 }}>{transformSpace === "world" ? "W" : "L"}</Typography></IconButton></Tooltip>
      <Tooltip title={gridVisible ? "Hide grid" : "Show grid"}><IconButton aria-label={gridVisible ? "Hide grid" : "Show grid"} size="small" color={gridVisible ? "primary" : "default"} onClick={() => setGridVisible(!gridVisible)}><Grid4x4RoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title={axesVisible ? "Hide axes" : "Show axes"}><IconButton aria-label={axesVisible ? "Hide axes" : "Show axes"} size="small" color={axesVisible ? "primary" : "default"} onClick={() => setAxesVisible(!axesVisible)}><StraightenRoundedIcon fontSize="small" /></IconButton></Tooltip>
    </Stack>
  );
}

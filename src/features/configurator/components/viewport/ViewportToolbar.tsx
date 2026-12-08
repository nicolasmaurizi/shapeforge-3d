"use client";

import { IconButton, Stack, Tooltip } from "@mui/material";
import Grid4x4RoundedIcon from "@mui/icons-material/Grid4x4Rounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import type { CameraControllerHandle } from "./CameraControls";

export function ViewportToolbar({ cameraController }: Readonly<{ cameraController: React.RefObject<CameraControllerHandle | null> }>) {
  const gridVisible = useConfiguratorStore((state) => state.gridVisible);
  const axesVisible = useConfiguratorStore((state) => state.axesVisible);
  const setGridVisible = useConfiguratorStore((state) => state.setGridVisible);
  const setAxesVisible = useConfiguratorStore((state) => state.setAxesVisible);

  return (
    <Stack direction="row" spacing={0.5} sx={{ position: "absolute", top: 12, right: 12, zIndex: 1, p: 0.5, border: 1, borderColor: "divider", borderRadius: 1.5, bgcolor: "background.paper", boxShadow: 3 }}>
      <Tooltip title="Reset camera"><IconButton aria-label="Reset camera" size="small" onClick={() => cameraController.current?.reset()}><RefreshRoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title={gridVisible ? "Hide grid" : "Show grid"}><IconButton aria-label={gridVisible ? "Hide grid" : "Show grid"} size="small" color={gridVisible ? "primary" : "default"} onClick={() => setGridVisible(!gridVisible)}><Grid4x4RoundedIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title={axesVisible ? "Hide axes" : "Show axes"}><IconButton aria-label={axesVisible ? "Hide axes" : "Show axes"} size="small" color={axesVisible ? "primary" : "default"} onClick={() => setAxesVisible(!axesVisible)}><StraightenRoundedIcon fontSize="small" /></IconButton></Tooltip>
    </Stack>
  );
}

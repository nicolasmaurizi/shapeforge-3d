"use client";

import { useTheme } from "@mui/material/styles";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { DEFAULT_SCENE_CONFIGURATION } from "@/domain/entities/SceneConfiguration";
import type { CameraControllerHandle } from "./CameraControls";
import { CameraControls } from "./CameraControls";
import { DemoCube } from "./DemoCube";
import { SceneGrid } from "./SceneGrid";
import { SceneLighting } from "./SceneLighting";
import { forwardRef } from "react";

export const SceneContent = forwardRef<CameraControllerHandle>(function SceneContent(_, ref) {
  const theme = useTheme();
  const gridVisible = useConfiguratorStore((state) => state.gridVisible);
  const axesVisible = useConfiguratorStore((state) => state.axesVisible);
  const darkMode = theme.palette.mode === "dark";
  const configuration = DEFAULT_SCENE_CONFIGURATION;

  return (
    <>
      <color attach="background" args={[darkMode ? configuration.background.dark : configuration.background.light]} />
      <CameraControls ref={ref} configuration={configuration.camera} />
      <SceneLighting configuration={configuration.lighting} />
      <SceneGrid visible={gridVisible} darkMode={darkMode} />
      <axesHelper args={[3]} visible={axesVisible} />
      <DemoCube />
    </>
  );
});

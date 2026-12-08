"use client";

import { useTheme } from "@mui/material/styles";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { DEFAULT_SCENE_CONFIGURATION } from "@/domain/entities/SceneConfiguration";
import type { CameraControllerHandle } from "./CameraControls";
import { CameraControls } from "./CameraControls";
import { SceneGrid } from "./SceneGrid";
import { SceneLighting } from "./SceneLighting";
import { forwardRef } from "react";
import { SceneObjectMesh } from "./SceneObjectMesh";

export const SceneContent = forwardRef<CameraControllerHandle>(function SceneContent(_, ref) {
  const theme = useTheme();
  const gridVisible = useConfiguratorStore((state) => state.gridVisible);
  const axesVisible = useConfiguratorStore((state) => state.axesVisible);
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const darkMode = theme.palette.mode === "dark";
  const configuration = DEFAULT_SCENE_CONFIGURATION;

  return (
    <>
      <color attach="background" args={[darkMode ? configuration.background.dark : configuration.background.light]} />
      <CameraControls ref={ref} configuration={configuration.camera} />
      <SceneLighting configuration={configuration.lighting} />
      <SceneGrid visible={gridVisible} darkMode={darkMode} />
      <axesHelper args={[3]} visible={axesVisible} />
      <SceneObjectMesh sceneObject={sceneObject} />
    </>
  );
});

"use client";

import { forwardRef, useRef } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";
import { Canvas } from "@react-three/fiber";
import { DEFAULT_SCENE_CONFIGURATION } from "@/domain/entities/SceneConfiguration";
import { CameraControllerHandle } from "./CameraControls";
import { SceneContent } from "./SceneContent";
import { ViewportToolbar } from "./ViewportToolbar";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { SceneExportBridge, type SceneExportHandle } from "./SceneExportBridge";

function WebGLFallback() {
  return (
    <Paper sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", borderRadius: 0 }}>
      <Stack spacing={1} sx={{ p: 3, textAlign: "center", alignItems: "center" }}>
        <Typography variant="h6">3D viewport unavailable</Typography>
        <Typography variant="body2" color="text.secondary">This browser or device does not support WebGL.</Typography>
      </Stack>
    </Paper>
  );
}

export const SceneViewport = forwardRef<SceneExportHandle>(function SceneViewport(_, exportRef) {
  const cameraController = useRef<CameraControllerHandle>(null);
  const camera = DEFAULT_SCENE_CONFIGURATION.camera;
  const clearSelection = useConfiguratorStore((state) => state.clearSelection);

  return (
    <Box sx={{ position: "relative", width: "100%", height: "100%", minHeight: 520, overflow: "hidden", border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [camera.position.x, camera.position.y, camera.position.z], fov: camera.fieldOfView, near: camera.near, far: camera.far }}
        fallback={<WebGLFallback />}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onPointerMissed={() => clearSelection()}
      >
        <SceneExportBridge ref={exportRef} />
        <SceneContent ref={cameraController} />
      </Canvas>
      <ViewportToolbar cameraController={cameraController} />
    </Box>
  );
});

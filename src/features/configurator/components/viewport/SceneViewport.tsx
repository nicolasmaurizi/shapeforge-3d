"use client";

import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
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
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const camera = DEFAULT_SCENE_CONFIGURATION.camera;
  const clearSelection = useConfiguratorStore((state) => state.clearSelection);
  const handleCreated = useCallback(({ gl }: { gl: THREE.WebGLRenderer }) => setRenderer(gl), []);

  useEffect(() => {
    if (!renderer) return undefined;
    const canvas = renderer.domElement;
    const handleContextLost = (event: Event) => { event.preventDefault(); setContextLost(true); };
    const handleContextRestored = () => setContextLost(false);
    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    canvas.addEventListener("webglcontextrestored", handleContextRestored, false);
    return () => { canvas.removeEventListener("webglcontextlost", handleContextLost); canvas.removeEventListener("webglcontextrestored", handleContextRestored); };
  }, [renderer]);

  return (
    <Box data-testid="scene-viewport" sx={{ position: "relative", width: "100%", height: "100%", minHeight: 520, overflow: "hidden", border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [camera.position.x, camera.position.y, camera.position.z], fov: camera.fieldOfView, near: camera.near, far: camera.far }}
        fallback={<WebGLFallback />}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={handleCreated}
        onPointerMissed={() => clearSelection()}
      >
        <SceneExportBridge ref={exportRef} />
        <SceneContent ref={cameraController} />
      </Canvas>
      {contextLost ? <Paper role="alert" sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", bgcolor: "background.paper", opacity: 0.96 }}><Stack spacing={1} sx={{ p: 3, textAlign: "center", alignItems: "center" }}><Typography variant="h6">3D viewport paused</Typography><Typography variant="body2" color="text.secondary">The graphics context was lost. Reload the page if it does not recover.</Typography></Stack></Paper> : null}
      <ViewportToolbar cameraController={cameraController} />
    </Box>
  );
});

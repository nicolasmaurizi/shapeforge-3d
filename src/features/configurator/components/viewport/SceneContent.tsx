"use client";

import { useTheme } from "@mui/material/styles";
import { forwardRef, useRef, useState } from "react";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { DEFAULT_SCENE_CONFIGURATION } from "@/domain/entities/SceneConfiguration";
import { getGroundAlignedY, getRenderablePosition } from "@/domain/entities/SceneObject";
import { ObjectTransformService } from "@/domain/services/ObjectTransformService";
import type { CameraControllerHandle } from "./CameraControls";
import { CameraControls } from "./CameraControls";
import { SceneGrid } from "./SceneGrid";
import { SceneLighting } from "./SceneLighting";
import { SceneObjectMesh } from "./SceneObjectMesh";

export const SceneContent = forwardRef<CameraControllerHandle>(function SceneContent(_, ref) {
  const theme = useTheme();
  const gridVisible = useConfiguratorStore((state) => state.gridVisible);
  const axesVisible = useConfiguratorStore((state) => state.axesVisible);
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const transformMode = useConfiguratorStore((state) => state.transformMode);
  const transformSpace = useConfiguratorStore((state) => state.transformSpace);
  const applyObjectTransform = useConfiguratorStore((state) => state.applyObjectTransform);
  const objectGroupRef = useRef<THREE.Group>(null!);
  const [transformDragging, setTransformDragging] = useState(false);
  const darkMode = theme.palette.mode === "dark";
  const configuration = DEFAULT_SCENE_CONFIGURATION;
  const rotationRadians = ObjectTransformService.degreesToRadians({ x: sceneObject.rotation[0], y: sceneObject.rotation[1], z: sceneObject.rotation[2] });

  return (
    <>
      <color attach="background" args={[darkMode ? configuration.background.dark : configuration.background.light]} />
      <CameraControls ref={ref} configuration={configuration.camera} enabled={!transformDragging} />
      <SceneLighting configuration={configuration.lighting} />
      <SceneGrid visible={gridVisible} darkMode={darkMode} />
      <axesHelper args={[3]} visible={axesVisible} />
      <TransformControls object={objectGroupRef} mode={transformMode} space={transformSpace} onMouseDown={() => setTransformDragging(true)} onMouseUp={() => {
        const group = objectGroupRef.current;
        if (group) {
          const supportOffset = getGroundAlignedY(sceneObject.geometry) * group.scale.y;
          applyObjectTransform({
            position: { x: group.position.x, y: group.position.y - supportOffset, z: group.position.z },
            rotation: ObjectTransformService.radiansToDegrees({ x: group.rotation.x, y: group.rotation.y, z: group.rotation.z }),
            scale: { x: group.scale.x, y: group.scale.y, z: group.scale.z },
          });
        }
        setTransformDragging(false);
      }}>
        <group ref={objectGroupRef} position={getRenderablePosition(sceneObject)} rotation={[rotationRadians.x, rotationRadians.y, rotationRadians.z]} scale={sceneObject.scale}>
          <SceneObjectMesh sceneObject={sceneObject} />
        </group>
      </TransformControls>
    </>
  );
});

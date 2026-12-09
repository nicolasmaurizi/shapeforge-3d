"use client";
import { useTheme } from "@mui/material/styles";
import { forwardRef, memo, useMemo, useRef, useState } from "react";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";
import { DEFAULT_SCENE_CONFIGURATION } from "@/domain/entities/SceneConfiguration";
import { getGroundAlignedY, getRenderablePosition, type SceneObject } from "@/domain/entities/SceneObject";
import { ObjectTransformService } from "@/domain/services/ObjectTransformService";
import type { CameraControllerHandle } from "./CameraControls";
import { CameraControls } from "./CameraControls";
import { SceneGrid } from "./SceneGrid";
import { SceneLighting } from "./SceneLighting";
import { SceneObjectMesh } from "./SceneObjectMesh";

const SceneObjectNode = memo(function SceneObjectNode({ object, selected, groupRef, selectObject }: Readonly<{ object: SceneObject; selected: boolean; groupRef?: React.Ref<THREE.Group>; selectObject: (id: string) => void }>) {
  const position = useMemo(() => getRenderablePosition(object), [object]);
  const rotation = useMemo(() => {
    const radians = ObjectTransformService.degreesToRadians({ x: object.rotation[0], y: object.rotation[1], z: object.rotation[2] });
    return [radians.x, radians.y, radians.z] as [number, number, number];
  }, [object]);
  return <group ref={groupRef} position={position} rotation={rotation} scale={object.scale}><SceneObjectMesh sceneObject={object} selected={selected} onSelect={() => selectObject(object.id)} /></group>;
});

export const SceneContent = forwardRef<CameraControllerHandle>(function SceneContent(_, ref) {
  const theme = useTheme();
  const gridVisible = useConfiguratorStore((state) => state.gridVisible);
  const axesVisible = useConfiguratorStore((state) => state.axesVisible);
  const objects = useConfiguratorStore((state) => state.sceneObjects);
  const selectedId = useConfiguratorStore((state) => state.selectedObjectId);
  const selectObject = useConfiguratorStore((state) => state.selectObject);
  const applyObjectTransform = useConfiguratorStore((state) => state.applyObjectTransform);
  const transformMode = useConfiguratorStore((state) => state.transformMode);
  const transformSpace = useConfiguratorStore((state) => state.transformSpace);
  const selectedGroupRef = useRef<THREE.Group>(null!);
  const [transformDragging, setTransformDragging] = useState(false);
  const configuration = DEFAULT_SCENE_CONFIGURATION;
  const selectedObject = objects.find((object) => object.id === selectedId);
  const finishTransform = () => {
    const group = selectedGroupRef.current;
    if (group && selectedObject) {
      const supportOffset = getGroundAlignedY(selectedObject.geometry) * group.scale.y;
      applyObjectTransform({ position: { x: group.position.x, y: group.position.y - supportOffset, z: group.position.z }, rotation: ObjectTransformService.radiansToDegrees({ x: group.rotation.x, y: group.rotation.y, z: group.rotation.z }), scale: { x: group.scale.x, y: group.scale.y, z: group.scale.z } });
    }
    setTransformDragging(false);
  };
  const renderObject = (object: SceneObject) => <SceneObjectNode key={object.id} object={object} selected={object.id === selectedId} groupRef={object.id === selectedId ? selectedGroupRef : undefined} selectObject={selectObject} />;
  return <>
    <color attach="background" args={[theme.palette.mode === "dark" ? configuration.background.dark : configuration.background.light]} />
    <CameraControls ref={ref} configuration={configuration.camera} enabled={!transformDragging} />
    <SceneLighting configuration={configuration.lighting} />
    <SceneGrid visible={gridVisible} darkMode={theme.palette.mode === "dark"} />
    <axesHelper args={[3]} visible={axesVisible} />
    {selectedObject ? <TransformControls key={`controls-${selectedObject.id}`} object={selectedGroupRef} mode={transformMode} space={transformSpace} onMouseDown={() => setTransformDragging(true)} onMouseUp={finishTransform}>{renderObject(selectedObject)}</TransformControls> : null}
    {objects.filter((object) => object.id !== selectedId).map(renderObject)}
  </>;
});

"use client";

import { useEffect, useMemo } from "react";
import { GeometryFactory } from "@/domain/factories/GeometryFactory";
import type { SceneObject } from "@/domain/entities/SceneObject";

export function SceneObjectMesh({ sceneObject }: Readonly<{ sceneObject: SceneObject }>) {
  const geometry = useMemo(() => GeometryFactory.create(sceneObject.geometry), [sceneObject.geometry]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      castShadow
      geometry={geometry}
      position={sceneObject.position}
      rotation={sceneObject.rotation}
      scale={sceneObject.scale}
    >
      <meshStandardMaterial
        color={sceneObject.material.color}
        metalness={sceneObject.material.metalness}
        roughness={sceneObject.material.roughness}
      />
    </mesh>
  );
}

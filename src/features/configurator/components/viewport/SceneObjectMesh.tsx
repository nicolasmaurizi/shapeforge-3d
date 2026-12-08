"use client";

import { useMemo } from "react";
import { GeometryFactory } from "@/domain/factories/GeometryFactory";
import type { SceneObject } from "@/domain/entities/SceneObject";
import { createProceduralTexture } from "@/lib/three/createProceduralTexture";
import { useDeferredResourceDisposal } from "@/lib/three/useDeferredResourceDisposal";
import { createMaterialRenderProperties, shouldUsePhysicalMaterial } from "@/lib/three/MaterialRenderingAdapter";

export function SceneObjectMesh({ sceneObject }: Readonly<{ sceneObject: SceneObject }>) {
  const geometry = useMemo(() => GeometryFactory.create(sceneObject.geometry), [sceneObject.geometry]);
  const texture = useMemo(() => createProceduralTexture(sceneObject.material.texture), [sceneObject.material.texture]);

  useDeferredResourceDisposal(geometry);
  useDeferredResourceDisposal(texture);
  const materialProperties = createMaterialRenderProperties(sceneObject.material, texture);

  return (
    <mesh
      castShadow
      geometry={geometry}
      position={sceneObject.position}
      rotation={sceneObject.rotation}
      scale={sceneObject.scale}
    >
      {shouldUsePhysicalMaterial(sceneObject.material) ? (
        <meshPhysicalMaterial
          {...materialProperties}
        />
      ) : (
        <meshStandardMaterial
          color={materialProperties.color}
          map={materialProperties.map}
          metalness={materialProperties.metalness}
          roughness={materialProperties.roughness}
          opacity={materialProperties.opacity}
          transparent={materialProperties.transparent}
          wireframe={materialProperties.wireframe}
          depthWrite={materialProperties.depthWrite}
        />
      )}
    </mesh>
  );
}

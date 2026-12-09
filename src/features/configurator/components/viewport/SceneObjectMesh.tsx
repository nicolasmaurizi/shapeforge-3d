"use client";

import { memo, useMemo } from "react";
import { Edges } from "@react-three/drei";
import { GeometryFactory } from "@/domain/factories/GeometryFactory";
import type { SceneObject } from "@/domain/entities/SceneObject";
import { createProceduralTexture } from "@/lib/three/createProceduralTexture";
import { useDeferredResourceDisposal } from "@/lib/three/useDeferredResourceDisposal";
import { createMaterialRenderProperties, shouldUsePhysicalMaterial } from "@/lib/three/MaterialRenderingAdapter";

export const SceneObjectMesh = memo(function SceneObjectMesh({ sceneObject, selected, onSelect }: Readonly<{ sceneObject: SceneObject; selected: boolean; onSelect: () => void }>) {
  const geometry = useMemo(() => GeometryFactory.create(sceneObject.geometry), [sceneObject.geometry]);
  const texture = useMemo(() => createProceduralTexture(sceneObject.material.texture), [sceneObject.material.texture]);

  useDeferredResourceDisposal(geometry);
  useDeferredResourceDisposal(texture);
  const { map, ...materialProperties } = createMaterialRenderProperties(sceneObject.material, texture);

  return (
    <mesh
      castShadow
      geometry={geometry}
      onPointerDown={(event) => { event.stopPropagation(); onSelect(); }}
    >
      {shouldUsePhysicalMaterial(sceneObject.material) ? (
        <meshPhysicalMaterial
          {...materialProperties}
          {...(map ? { map } : {})}
        />
      ) : (
        <meshStandardMaterial
          color={materialProperties.color}
          {...(map ? { map } : {})}
          metalness={materialProperties.metalness}
          roughness={materialProperties.roughness}
          opacity={materialProperties.opacity}
          transparent={materialProperties.transparent}
          wireframe={materialProperties.wireframe}
          depthWrite={materialProperties.depthWrite}
        />
      )}
      {selected ? <Edges color="#4c9dff" lineWidth={2} /> : null}
    </mesh>
  );
});

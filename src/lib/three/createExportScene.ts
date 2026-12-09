import * as THREE from "three";
import { GeometryFactory } from "@/domain/factories/GeometryFactory";
import type { SceneObject } from "@/domain/entities/SceneObject";
import { getRenderablePosition } from "@/domain/entities/SceneObject";
import { createProceduralTexture } from "@/lib/three/createProceduralTexture";
import { createMaterialRenderProperties, shouldUsePhysicalMaterial } from "@/lib/three/MaterialRenderingAdapter";
import { ObjectTransformService } from "@/domain/services/ObjectTransformService";

export interface ExportSceneResources { root: THREE.Group; dispose: () => void; }

export function createExportScene(objects: readonly SceneObject[]): ExportSceneResources {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  root.name = "ShapeForge Scene";
  for (const object of objects) {
    const geometry = GeometryFactory.create(object.geometry);
    const texture = createProceduralTexture(object.material.texture);
    const properties = createMaterialRenderProperties(object.material, texture);
    const material = shouldUsePhysicalMaterial(object.material)
      ? new THREE.MeshPhysicalMaterial(properties)
      : new THREE.MeshStandardMaterial(properties);
    const mesh = new THREE.Mesh(geometry, material);
    const rotation = ObjectTransformService.degreesToRadians({ x: object.rotation[0], y: object.rotation[1], z: object.rotation[2] });
    mesh.name = object.name;
    mesh.position.set(...getRenderablePosition(object));
    mesh.rotation.set(rotation.x, rotation.y, rotation.z);
    mesh.scale.set(...object.scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    geometries.push(geometry);
    materials.push(material);
    if (texture) textures.push(texture);
  }
  return { root, dispose: () => { geometries.forEach((geometry) => geometry.dispose()); materials.forEach((material) => material.dispose()); textures.forEach((texture) => texture.dispose()); } };
}

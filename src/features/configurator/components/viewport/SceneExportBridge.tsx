"use client";

import { forwardRef, useImperativeHandle } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import type { SceneObject } from "@/domain/entities/SceneObject";
import { DEFAULT_SCENE_CONFIGURATION } from "@/domain/entities/SceneConfiguration";
import { createExportScene } from "@/lib/three/createExportScene";

export interface SceneExportHandle { exportPng: (objects: readonly SceneObject[]) => Promise<void>; exportGlb: (objects: readonly SceneObject[]) => Promise<void>; }

export const SceneExportBridge = forwardRef<SceneExportHandle>(function SceneExportBridge(_, ref) {
  const { gl, scene, camera } = useThree();
  useImperativeHandle(ref, () => ({
    exportPng: async (objects) => {
      const resources = createExportScene(objects);
      const exportScene = new THREE.Scene();
      exportScene.background = scene.background instanceof THREE.Color ? scene.background.clone() : new THREE.Color(DEFAULT_SCENE_CONFIGURATION.background.dark);
      exportScene.add(resources.root);
      exportScene.add(new THREE.AmbientLight(0xffffff, DEFAULT_SCENE_CONFIGURATION.lighting.ambientIntensity));
      const key = new THREE.DirectionalLight(0xffffff, DEFAULT_SCENE_CONFIGURATION.lighting.keyIntensity);
      key.position.set(5, 8, 5);
      exportScene.add(key);
      try {
        gl.render(exportScene, camera);
        const blob = await new Promise<Blob | null>((resolve) => gl.domElement.toBlob(resolve, "image/png"));
        if (!blob) throw new Error("The viewport image could not be captured.");
        downloadBlob(blob, `shapeforge-scene-${timestamp()}.png`);
      } finally {
        gl.render(scene, camera);
        resources.dispose();
      }
    },
    exportGlb: async (objects) => {
      const resources = createExportScene(objects);
      try {
        const exporter = new GLTFExporter();
        const result = await new Promise<ArrayBuffer>((resolve, reject) => exporter.parse(resources.root, (value) => { if (value instanceof ArrayBuffer) resolve(value); else reject(new Error("GLB exporter returned a non-binary document.")); }, reject, { binary: true, onlyVisible: true }));
        downloadBlob(new Blob([result], { type: "model/gltf-binary" }), `shapeforge-scene-${timestamp()}.glb`);
      } finally { resources.dispose(); }
    },
  }), [camera, gl, scene]);
  return null;
});

function downloadBlob(blob: Blob, filename: string): void { const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url); }
function timestamp(): string { return new Date().toISOString().replace(/[:.]/g, "-"); }

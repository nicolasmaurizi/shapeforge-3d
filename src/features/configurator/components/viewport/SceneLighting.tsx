"use client";

import type { SceneLightingConfiguration } from "@/domain/entities/SceneConfiguration";

export function SceneLighting({ configuration }: Readonly<{ configuration: SceneLightingConfiguration }>) {
  return (
    <>
      <ambientLight intensity={configuration.ambientIntensity} />
      <directionalLight
        castShadow
        intensity={configuration.keyIntensity}
        position={[5, 8, 5]}
        shadow-bias={-0.0002}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.1}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight intensity={configuration.fillIntensity} position={[-4, 3, -5]} />
    </>
  );
}

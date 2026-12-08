"use client";

import { Grid } from "@react-three/drei";

export function SceneGrid({ visible, darkMode }: Readonly<{ visible: boolean; darkMode: boolean }>) {
  if (!visible) return null;

  return (
    <>
      <Grid
        infiniteGrid
        cellSize={0.5}
        sectionSize={2}
        fadeDistance={28}
        fadeStrength={1.4}
        cellColor={darkMode ? "#263746" : "#c4cfdb"}
        sectionColor={darkMode ? "#3f5d73" : "#8ea0b3"}
        position={[0, 0.02, 0]}
      />
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[100, 100]} />
        <shadowMaterial opacity={darkMode ? 0.24 : 0.12} />
      </mesh>
    </>
  );
}

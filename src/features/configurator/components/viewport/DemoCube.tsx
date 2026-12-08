"use client";

export function DemoCube() {
  return (
    <mesh castShadow position={[0, 1, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#4c9dff" metalness={0.15} roughness={0.45} />
    </mesh>
  );
}

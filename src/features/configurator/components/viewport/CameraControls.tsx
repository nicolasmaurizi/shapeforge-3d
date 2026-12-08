"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { CameraConfiguration } from "@/domain/entities/CameraConfiguration";

export interface CameraControllerHandle {
  reset: () => void;
}

export const CameraControls = forwardRef<CameraControllerHandle, Readonly<{ configuration: CameraConfiguration; enabled?: boolean }>>(
  function CameraControls({ configuration, enabled = true }, ref) {
    const controlsRef = useRef<OrbitControlsImpl>(null);
    const { camera } = useThree();

    useImperativeHandle(ref, () => ({
      reset: () => {
        camera.position.set(configuration.position.x, configuration.position.y, configuration.position.z);
        controlsRef.current?.target.set(configuration.target.x, configuration.target.y, configuration.target.z);
        controlsRef.current?.update();
      },
    }), [camera, configuration]);

    return (
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={enabled}
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={18}
        target={[configuration.target.x, configuration.target.y, configuration.target.z]}
      />
    );
  },
);

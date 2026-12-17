"use client";

import React, { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";

export interface ZoomCommand {
  id: number;
  direction: "in" | "out" | "reset";
}

interface FittingOrbitControlsProps {
  viewAngle: number;
  autoRotate: boolean;
  zoomCommand?: ZoomCommand | null;
  onAngleChange?: (radians: number) => void;
}

const MIN_DISTANCE = 4.4;
const MAX_DISTANCE = 7.8;
const DEFAULT_DISTANCE = 5.6;

export function FittingOrbitControls({
  viewAngle,
  autoRotate,
  zoomCommand,
  onAngleChange,
}: FittingOrbitControlsProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((state) => state.camera);
  const lastReported = useRef(viewAngle);

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    orbit.setAzimuthalAngle(viewAngle);
    orbit.update();
    lastReported.current = viewAngle;
  }, [viewAngle]);

  useEffect(() => {
    if (!zoomCommand) return;
    const orbit = controls.current;
    if (!orbit) return;

    const offset = camera.position.clone().sub(orbit.target);
    const currentDistance = offset.length();
    const nextDistance =
      zoomCommand.direction === "reset"
        ? DEFAULT_DISTANCE
        : THREE.MathUtils.clamp(
            currentDistance +
              (zoomCommand.direction === "in" ? -0.38 : 0.38),
            MIN_DISTANCE,
            MAX_DISTANCE
          );

    camera.position
      .copy(orbit.target)
      .add(offset.normalize().multiplyScalar(nextDistance));
    orbit.update();
  }, [camera, zoomCommand]);

  const handleChange = () => {
    const angle = controls.current?.getAzimuthalAngle();
    if (angle === undefined) return;
    if (Math.abs(angle - lastReported.current) < 0.025) return;
    lastReported.current = angle;
    onAngleChange?.(angle);
  };

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.64}
      autoRotate={autoRotate}
      autoRotateSpeed={1.5}
      target={[0, 0.05, 0]}
      onChange={handleChange}
    />
  );
}

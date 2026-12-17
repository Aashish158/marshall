"use client";

import React, { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export interface ZoomCommand {
  id: number;
  direction: "in" | "out" | "reset";
}

export interface ModelControlsProps {
  /** Target horizontal azimuth in radians (e.g. 0, π/2, π, -π/2). */
  targetAzimuth: number;
  /** Enables continuous slow turntable rotation. */
  autoRotate: boolean;
  /** Imperative zoom command triggered from toolbar buttons. */
  zoomCommand?: ZoomCommand | null;
  /** Fired smoothly when azimuth changes (radians). */
  onAngleChange?: (radians: number) => void;
}

const MIN_DISTANCE = 1.9;
const MAX_DISTANCE = 4.6;
const DEFAULT_DISTANCE = 3.1;
const TARGET_Y = 0.88;

function shortestAngleDiff(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * 360-degree studio orbit controls tailored for a 1.65 m standing human avatar.
 * Supports mouse drag, touch pinch-zoom/rotate, smooth camera preset transitions,
 * zoom limits, and optional auto-rotation.
 */
export function ModelControls({
  targetAzimuth,
  autoRotate,
  zoomCommand,
  onAngleChange,
}: ModelControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const camera = useThree((state) => state.camera);
  const desiredAzimuthRef = useRef<number | null>(null);
  const desiredDistanceRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const lastReportedAngleRef = useRef(targetAzimuth);

  useEffect(() => {
    desiredAzimuthRef.current = targetAzimuth;
  }, [targetAzimuth]);

  useEffect(() => {
    if (!zoomCommand) return;
    const orbit = controlsRef.current;
    if (!orbit) return;

    const currentDist = camera.position.distanceTo(orbit.target);
    if (zoomCommand.direction === "reset") {
      desiredDistanceRef.current = DEFAULT_DISTANCE;
      desiredAzimuthRef.current = 0;
    } else {
      const step = zoomCommand.direction === "in" ? -0.35 : 0.35;
      desiredDistanceRef.current = THREE.MathUtils.clamp(
        currentDist + step,
        MIN_DISTANCE,
        MAX_DISTANCE
      );
    }
  }, [camera, zoomCommand]);

  useFrame((_, delta) => {
    const orbit = controlsRef.current;
    if (!orbit) return;

    if (!isDraggingRef.current && desiredAzimuthRef.current !== null) {
      const current = orbit.getAzimuthalAngle();
      const diff = shortestAngleDiff(current, desiredAzimuthRef.current);
      if (Math.abs(diff) < 0.004) {
        orbit.setAzimuthalAngle(desiredAzimuthRef.current);
        desiredAzimuthRef.current = null;
      } else {
        const step = diff * Math.min(1, delta * 7.5);
        orbit.setAzimuthalAngle(current + step);
      }
      orbit.update();
    }

    if (desiredDistanceRef.current !== null) {
      const offset = camera.position.clone().sub(orbit.target);
      const currentDist = offset.length();
      const nextDist = THREE.MathUtils.lerp(
        currentDist,
        desiredDistanceRef.current,
        Math.min(1, delta * 8)
      );
      camera.position
        .copy(orbit.target)
        .add(offset.normalize().multiplyScalar(nextDist));
      if (Math.abs(nextDist - desiredDistanceRef.current) < 0.01) {
        desiredDistanceRef.current = null;
      }
      orbit.update();
    }
  });

  const handleStart = () => {
    isDraggingRef.current = true;
    desiredAzimuthRef.current = null;
    desiredDistanceRef.current = null;
  };

  const handleEnd = () => {
    isDraggingRef.current = false;
  };

  const handleChange = () => {
    const angle = controlsRef.current?.getAzimuthalAngle();
    if (angle === undefined) return;
    if (Math.abs(angle - lastReportedAngleRef.current) < 0.02) return;
    lastReportedAngleRef.current = angle;
    onAngleChange?.(angle);
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.85}
      zoomSpeed={0.75}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.56}
      autoRotate={autoRotate}
      autoRotateSpeed={1.35}
      target={[0, TARGET_Y, 0]}
      onStart={handleStart}
      onEnd={handleEnd}
      onChange={handleChange}
    />
  );
}

export default ModelControls;

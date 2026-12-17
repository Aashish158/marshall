"use client";

import React, { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { AvatarAnimationState } from "@/data/bridal-collections";

export interface ClothAnimationProps {
  /** Target collection ID requested by the customer. */
  selectedCollectionId: string;
  /** Currently mounted collection ID rendered by `GarmentLoader`. */
  displayedCollectionId: string;
  /** Current character + cloth transition state. */
  animationState: AvatarAnimationState;
  /** Commits the new garment mesh at the midpoint of the changing animation. */
  onCommitCollection: (collectionId: string) => void;
  /** Updates the shared avatar + garment animation state. */
  onAnimationStateChange: (nextState: AvatarAnimationState) => void;
  /** Current turntable / user orbit azimuth in radians (used for drape inertia). */
  turntableAngle?: number;
  children: React.ReactNode;
}

const CHANGE_OUT_MS = 420;
const CHANGE_IN_MS = 560;
const SETTLE_MS = 680;

const CLOTH_BONE_PATTERN = /(skirt|dupatta|veil|pallu|cloth|hem|flare|drape)/i;

/**
 * Coordinates outfit-change choreography and secondary cloth bone motion:
 * 1. When `selectedCollectionId` changes, plays `changing_out` before unmounting
 *    the previous garment so meshes never teleport or pop abruptly.
 * 2. Swaps the garment at the midpoint, then transitions through `changing_in`
 *    -> `settling` -> `idle` so baked cloth clips settle naturally.
 * 3. For rigged garments that expose secondary cloth bones (`Skirt_*`,
 *    `Dupatta_*`, `Veil_*`) without baked clips, applies subtle gravity-aligned
 *    sway & rotational inertia during movement.
 */
export function ClothAnimation({
  selectedCollectionId,
  displayedCollectionId,
  animationState,
  onCommitCollection,
  onAnimationStateChange,
  turntableAngle = 0,
  children,
}: ClothAnimationProps) {
  const containerRef = useRef<THREE.Group>(null);
  const clothBonesRef = useRef<
    Array<{ bone: THREE.Bone; restRotation: THREE.Euler; phaseOffset: number }>
  >([]);
  const prevAngleRef = useRef(turntableAngle);
  const angularVelocityRef = useRef(0);

  // Orchestrate smooth transition phases whenever the customer picks a new dress
  useEffect(() => {
    if (selectedCollectionId === displayedCollectionId) {
      return;
    }

    onAnimationStateChange("changing_out");

    let changeInTimer: number | undefined;
    let settleTimer: number | undefined;

    const swapTimer = window.setTimeout(() => {
      onCommitCollection(selectedCollectionId);
      onAnimationStateChange("changing_in");

      changeInTimer = window.setTimeout(() => {
        onAnimationStateChange("settling");

        settleTimer = window.setTimeout(() => {
          onAnimationStateChange("idle");
        }, SETTLE_MS);
      }, CHANGE_IN_MS);
    }, CHANGE_OUT_MS);

    return () => {
      window.clearTimeout(swapTimer);
      if (changeInTimer !== undefined) window.clearTimeout(changeInTimer);
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
    };
  }, [
    displayedCollectionId,
    onAnimationStateChange,
    onCommitCollection,
    selectedCollectionId,
  ]);

  // Discover secondary cloth bones in mounted GLB garments for subtle inertia
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const discovered: Array<{
      bone: THREE.Bone;
      restRotation: THREE.Euler;
      phaseOffset: number;
    }> = [];

    root.traverse((obj) => {
      if ((obj as THREE.Bone).isBone && CLOTH_BONE_PATTERN.test(obj.name)) {
        const bone = obj as THREE.Bone;
        discovered.push({
          bone,
          restRotation: bone.rotation.clone(),
          phaseOffset: discovered.length * 0.45,
        });
      }
    });

    clothBonesRef.current = discovered;
    return () => {
      clothBonesRef.current = [];
    };
  }, [displayedCollectionId]);

  useFrame((state, delta) => {
    const angleDelta = turntableAngle - prevAngleRef.current;
    prevAngleRef.current = turntableAngle;

    const clampedDelta = Math.min(delta, 0.05);
    const instantVel =
      clampedDelta > 0 ? THREE.MathUtils.clamp(angleDelta / clampedDelta, -4, 4) : 0;
    angularVelocityRef.current = THREE.MathUtils.lerp(
      angularVelocityRef.current,
      instantVel,
      0.12
    );

    if (clothBonesRef.current.length === 0) return;

    const t = state.clock.elapsedTime;
    const settleBoost = animationState === "settling" ? 0.04 : 0.014;
    const inertia = angularVelocityRef.current * 0.028;

    for (const entry of clothBonesRef.current) {
      const breeze = Math.sin(t * 1.45 + entry.phaseOffset) * settleBoost;
      entry.bone.rotation.x = THREE.MathUtils.lerp(
        entry.bone.rotation.x,
        entry.restRotation.x + breeze,
        0.15
      );
      entry.bone.rotation.z = THREE.MathUtils.lerp(
        entry.bone.rotation.z,
        entry.restRotation.z + inertia,
        0.15
      );
    }
  });

  return (
    <group ref={containerRef} name="MM_ClothRigLayer">
      {children}
    </group>
  );
}

export default ClothAnimation;

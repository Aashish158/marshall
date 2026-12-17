"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import type * as THREE from "three";
import type {
  CharacterAssetEntry,
  GarmentAssetEntry,
} from "@/lib/data/fittingRoom";
import type { AccessoryKey, AccessorySelection } from "@/lib/data/wardrobe";

interface AssetCharacterProps {
  character: CharacterAssetEntry;
  garment: GarmentAssetEntry;
  accessories: AccessorySelection;
  transitionToken: number | string;
  onTransitionApplied?: () => void;
}

function cloneScene(scene: THREE.Object3D): THREE.Group {
  return SkeletonUtils.clone(scene) as THREE.Group;
}

function AccessoryModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => cloneScene(scene), [scene]);
  return <primitive object={clone} />;
}

function GarmentModel({
  garment,
  accessories,
  onApplied,
}: {
  garment: GarmentAssetEntry;
  accessories: AccessorySelection;
  onApplied?: () => void;
}) {
  const { scene } = useGLTF(garment.url as string);
  const clone = useMemo(() => cloneScene(scene), [scene]);

  useEffect(() => {
    onApplied?.();
  }, [garment.url, onApplied]);

  return (
    <group>
      <primitive object={clone} />
      {(Object.keys(accessories) as AccessoryKey[]).map((key) => {
        if (!accessories[key]) return null;
        const url = garment.accessoryUrls[key];
        return url ? <AccessoryModel key={key} url={url} /> : null;
      })}
    </group>
  );
}

/**
 * Asset-driven character. Requires the GLB files and bone/clip names documented
 * in VIRTUAL_FITTING_ASSETS.md. This component intentionally does not fall back
 * to primitives; FittingStage handles that separately.
 */
export default function AssetCharacter({
  character,
  garment,
  accessories,
  transitionToken,
  onTransitionApplied,
}: AssetCharacterProps) {
  const { scene, animations } = useGLTF(character.url as string);
  const model = useMemo(() => cloneScene(scene), [scene]);
  const { actions } = useAnimations(animations, model);
  const [displayedGarment, setDisplayedGarment] = useState(garment);
  const lastToken = useRef(transitionToken);

  useEffect(() => {
    const idle = actions[character.clips.idle];
    idle?.reset().fadeIn(0.5).play();
    return () => {
      idle?.fadeOut(0.3);
    };
  }, [actions, character.clips.idle]);

  useEffect(() => {
    if (lastToken.current === transitionToken) return;
    lastToken.current = transitionToken;

    const out = actions[character.clips.changeOut];
    const changeIn = actions[character.clips.changeIn];
    const settle = actions[character.clips.settle];

    out?.reset().fadeIn(0.15).play();

    const swapTimer = window.setTimeout(() => {
      setDisplayedGarment(garment);
      changeIn?.reset().fadeIn(0.35).play();
    }, 620);
    const settleTimer = window.setTimeout(() => {
      settle?.reset().fadeIn(0.25).play();
      onTransitionApplied?.();
    }, 1150);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(settleTimer);
      out?.fadeOut(0.2);
      changeIn?.fadeOut(0.2);
      settle?.fadeOut(0.2);
    };
  }, [actions, character.clips, garment, onTransitionApplied, transitionToken]);

  return (
    <group>
      <primitive object={model} />
      <GarmentModel
        garment={displayedGarment}
        accessories={accessories}
        onApplied={onTransitionApplied}
      />
    </group>
  );
}

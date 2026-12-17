"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type {
  AccessoryKey,
  AccessorySelection,
  BridalSilhouette,
  FitProfile,
} from "@/lib/data/wardrobe";
import {
  FittingOrbitControls,
  type ZoomCommand,
} from "@/components/fitting/FittingOrbitControls";

export interface BridalFitCanvasProps {
  skinHex: string;
  fabricHex: string;
  accentHex: string;
  silhouette: BridalSilhouette;
  lehengaStyle: string;
  dupattaStyle: string;
  sleeveDesign: string;
  embroidery: string;
  jewellery: string;
  fitProfile: FitProfile;
  accessories: AccessorySelection;
  viewAngle: number;
  autoRotate: boolean;
  showFitGuides: boolean;
  transitionToken: number | string;
  zoomCommand?: ZoomCommand | null;
  onAngleChange?: (radians: number) => void;
}

interface DerivedFit {
  bust: number;
  waist: number;
  hip: number;
  shoulder: number;
}

interface GarmentState {
  silhouette: BridalSilhouette;
  fabricHex: string;
  accentHex: string;
  lehengaStyle: string;
  dupattaStyle: string;
  sleeveDesign: string;
  embroidery: string;
  jewellery: string;
  accessories: AccessorySelection;
}

type GarmentProps = GarmentState & { fit: DerivedFit };

const readGarmentState = (props: BridalFitCanvasProps): GarmentState => ({
  silhouette: props.silhouette,
  fabricHex: props.fabricHex,
  accentHex: props.accentHex,
  lehengaStyle: props.lehengaStyle,
  dupattaStyle: props.dupattaStyle,
  sleeveDesign: props.sleeveDesign,
  embroidery: props.embroidery,
  jewellery: props.jewellery,
  accessories: props.accessories,
});

/** Field-wise comparison so identical state never triggers a re-render. */
const garmentEquals = (a: GarmentState, b: GarmentState): boolean =>
  a.silhouette === b.silhouette &&
  a.fabricHex === b.fabricHex &&
  a.accentHex === b.accentHex &&
  a.lehengaStyle === b.lehengaStyle &&
  a.dupattaStyle === b.dupattaStyle &&
  a.sleeveDesign === b.sleeveDesign &&
  a.embroidery === b.embroidery &&
  a.jewellery === b.jewellery &&
  (Object.keys(a.accessories) as AccessoryKey[]).every(
    (key) => a.accessories[key] === b.accessories[key]
  );

/**
 * Radius of a lathe profile at a given height. Trim and seams must be derived
 * from this instead of a fixed guess, otherwise they float off the fabric.
 */
const radiusAt = (profile: THREE.Vector2[], y: number): number => {
  if (y >= profile[0].y) return profile[0].x;
  for (let i = 0; i < profile.length - 1; i += 1) {
    const a = profile[i];
    const b = profile[i + 1];
    if (y <= a.y && y >= b.y) {
      const t = (a.y - y) / (a.y - b.y);
      return a.x + (b.x - a.x) * t;
    }
  }
  return profile[profile.length - 1].x;
};

/**
 * A trim strip that follows the skirt flare instead of a straight box that
 * pokes through or floats away from the fabric.
 */
function SkirtSeam({
  profile,
  angle,
  colour,
  metallic = true,
  thickness = 0.006,
}: {
  profile: THREE.Vector2[];
  angle: number;
  colour: string;
  metallic?: boolean;
  thickness?: number;
}) {
  const geometry = useMemo(() => {
    const points = profile.map(
      (point) =>
        new THREE.Vector3(
          Math.sin(angle) * point.x,
          point.y,
          Math.cos(angle) * point.x
        )
    );
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      36,
      thickness,
      6,
      false
    );
  }, [profile, angle, thickness]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <AccentMaterial color={colour} metallic={metallic} />
    </mesh>
  );
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lighten = (hex: string, amount = 0.25) =>
  `#${new THREE.Color(hex).lerp(new THREE.Color("#FFFFFF"), amount).getHexString()}`;

const embroideryHex = (style: string, accentHex: string) => {
  if (style === "Pearl Work") return "#F3E8D2";
  if (style === "Resham") return lighten(accentHex, 0.35);
  return accentHex;
};

const deriveFit = (profile: FitProfile): DerivedFit => ({
  bust: clamp(0.165 + (profile.bustCm - 88) * 0.0022, 0.14, 0.235),
  waist: clamp(0.135 + (profile.waistCm - 70) * 0.002, 0.11, 0.2),
  hip: clamp(0.195 + (profile.hipCm - 96) * 0.0022, 0.16, 0.275),
  shoulder: clamp(0.19 + (profile.bustCm - 88) * 0.0012, 0.17, 0.235),
});

function SkinMaterial({ hex }: { hex: string }) {
  return (
    <meshStandardMaterial color={hex} roughness={0.48} metalness={0.02} />
  );
}

function FabricMaterial({
  color,
  roughness = 0.52,
  opacity = 1,
  side = THREE.FrontSide,
}: {
  color: string;
  roughness?: number;
  opacity?: number;
  side?: THREE.Side;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={roughness}
      metalness={0.06}
      clearcoat={0.14}
      clearcoatRoughness={0.52}
      sheen={0.38}
      sheenColor={color}
      transparent={opacity < 1}
      opacity={opacity}
      side={side}
    />
  );
}

function AccentMaterial({
  color,
  metallic = true,
}: {
  color: string;
  metallic?: boolean;
}) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={metallic ? 0.78 : 0.12}
      roughness={metallic ? 0.28 : 0.5}
    />
  );
}

function Mannequin({
  skinHex,
  fit,
  showFitGuides,
}: {
  skinHex: string;
  fit: DerivedFit;
  showFitGuides: boolean;
}) {
  return (
    <group>
      <mesh position={[0, 0.98, 0]} scale={[1, 1.1, 0.94]} castShadow>
        <sphereGeometry args={[0.132, 32, 32]} />
        <SkinMaterial hex={skinHex} />
      </mesh>
      <mesh position={[0, 1.02, -0.1]} scale={[1.05, 0.9, 1]} castShadow>
        <sphereGeometry args={[0.086, 24, 24]} />
        <meshStandardMaterial color="#2B1B15" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.052, 0.062, 0.13, 24]} />
        <SkinMaterial hex={skinHex} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[fit.shoulder * 0.82, fit.waist * 0.94, 0.42, 32]} />
        <SkinMaterial hex={skinHex} />
      </mesh>
      <mesh position={[0, 0.785, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.062, fit.shoulder * 1.35, 8, 16]} />
        <SkinMaterial hex={skinHex} />
      </mesh>

      {[-1, 1].map((side) => (
        <group
          key={`arm-${side}`}
          position={[side * fit.shoulder * 0.99, 0.755, 0]}
          rotation={[0, 0, side * 0.09]}
        >
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.26, 6, 14]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
          {/* elbow joint keeps the arm visually continuous */}
          <mesh position={[side * 0.006, -0.3, 0]} castShadow>
            <sphereGeometry args={[0.044, 16, 16]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
          <mesh position={[side * 0.01, -0.45, 0.008]} castShadow>
            <capsuleGeometry args={[0.04, 0.26, 6, 14]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
          <mesh position={[side * 0.012, -0.62, 0.01]} castShadow>
            <sphereGeometry args={[0.046, 16, 16]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.28, 0]} scale={[1, 0.52, 0.82]} castShadow>
        <sphereGeometry args={[fit.hip, 32, 24]} />
        <SkinMaterial hex={skinHex} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={`leg-${side}`} position={[side * 0.086, 0.02, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.34, 6, 14]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
          <mesh position={[0, -0.58, 0]} castShadow>
            <capsuleGeometry args={[0.05, 0.32, 6, 14]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
          <mesh position={[0, -0.82, 0.045]} castShadow>
            <boxGeometry args={[0.105, 0.05, 0.19]} />
            <SkinMaterial hex={skinHex} />
          </mesh>
        </group>
      ))}

      {showFitGuides && (
        <group>
          {[
            { radius: fit.bust, y: 0.68 },
            { radius: fit.waist, y: 0.42 },
            { radius: fit.hip, y: 0.22 },
          ].map((guide) => (
            <mesh
              key={`guide-${guide.y}`}
              position={[0, guide.y, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[guide.radius + 0.018, 0.004, 8, 64]} />
              <meshBasicMaterial
                color="#C6A56B"
                transparent
                opacity={0.7}
                depthTest={false}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function Sleeves({
  sleeveDesign,
  fit,
  fabricHex,
}: {
  sleeveDesign: string;
  fit: DerivedFit;
  fabricHex: string;
}) {
  const length =
    sleeveDesign === "Full Sleeve"
      ? 0.38
      : sleeveDesign === "Elbow Length"
        ? 0.22
        : sleeveDesign === "Short Sleeve"
          ? 0.1
          : 0;

  if (length === 0) return null;

  return (
    <group>
      {[-1, 1].map((side) => (
        <group
          key={`sleeve-${side}`}
          position={[side * fit.shoulder * 0.99, 0.755, 0]}
          rotation={[0, 0, side * 0.09]}
        >
          <mesh position={[0, -length / 2, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.058, length, 20]} />
            <FabricMaterial color={fabricHex} />
          </mesh>
          <mesh position={[0, -length, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.058, 0.006, 8, 32]} />
            <AccentMaterial color="#C6A56B" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function EmbroideryBands({
  points,
  style,
  accentHex,
}: {
  points: Array<{ y: number; radius: number }>;
  style: string;
  accentHex: string;
}) {
  const colour = embroideryHex(style, accentHex);
  const metallic = style === "Zardozi" || style === "Zari Work";
  return (
    <group>
      {points.map((point) => (
        <mesh
          key={`embroidery-${point.y}`}
          position={[0, point.y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[point.radius, 0.007, 8, 80]} />
          <AccentMaterial color={colour} metallic={metallic} />
        </mesh>
      ))}
    </group>
  );
}

function Dupatta({
  dupattaStyle,
  fabricHex,
  enabled,
}: {
  dupattaStyle: string;
  fabricHex: string;
  enabled: boolean;
}) {
  if (!enabled) return null;
  const colour = lighten(fabricHex, 0.22);

  // Dupatta panels are curved sheets that wrap the body. A flat plane reads as
  // a floating rectangle, so every piece follows the torso instead.
  return (
    <group>
      {/* draped across the shoulders and upper back */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry
          args={[0.21, 0.23, 0.6, 44, 1, true, Math.PI - 1.3, 2.6]}
        />
        <FabricMaterial
          color={colour}
          opacity={0.74}
          side={THREE.DoubleSide}
          roughness={0.4}
        />
      </mesh>

      {/* fall over one shoulder, hugging the body down to the hip */}
      <mesh position={[0, 0.375, 0]} castShadow>
        <cylinderGeometry
          args={[0.17, 0.22, 0.45, 40, 1, true, -1, 0.8]}
        />
        <FabricMaterial
          color={colour}
          opacity={0.55}
          side={THREE.DoubleSide}
          roughness={0.4}
        />
      </mesh>

      {dupattaStyle === "Double Dupatta" && (
        <mesh position={[0, 0.385, 0]} castShadow>
          <cylinderGeometry
            args={[0.18, 0.23, 0.47, 40, 1, true, 0.2, 0.8]}
          />
          <FabricMaterial
            color={colour}
            opacity={0.64}
            side={THREE.DoubleSide}
            roughness={0.4}
          />
        </mesh>
      )}

      {dupattaStyle === "Veil Drape" && (
        <mesh position={[0, 0.84, -0.02]} castShadow>
          <cylinderGeometry
            args={[0.185, 0.35, 0.66, 44, 1, true, Math.PI - 1.6, 3.2]}
          />
          <FabricMaterial
            color={colour}
            opacity={0.56}
            side={THREE.DoubleSide}
            roughness={0.36}
          />
        </mesh>
      )}
    </group>
  );
}

function Accessories({
  jewellery,
  accessories,
  fit,
}: {
  jewellery: string;
  accessories: AccessorySelection;
  fit: DerivedFit;
}) {
  const colour =
    jewellery === "Kundan"
      ? "#F2E6C9"
      : jewellery === "Polki"
        ? "#D8CFC0"
        : jewellery === "Contemporary"
          ? "#B98287"
          : "#C6A56B";

  return (
    <group>
      {accessories.necklace && (
        <>
          <mesh position={[0, 0.79, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.008, 8, 48]} />
            <AccentMaterial color={colour} />
          </mesh>
          <mesh position={[0, 0.69, 0.14]}>
            <sphereGeometry args={[0.022, 16, 16]} />
            <AccentMaterial color={colour} />
          </mesh>
        </>
      )}

      {accessories.earrings &&
        [-1, 1].map((side) => (
          <mesh key={`earring-${side}`} position={[side * 0.14, 0.86, 0.02]}>
            <sphereGeometry args={[0.016, 12, 12]} />
            <AccentMaterial color={colour} />
          </mesh>
        ))}

      {accessories.maangTikka && (
        <mesh position={[0, 1.055, 0.115]}>
          <sphereGeometry args={[0.017, 12, 12]} />
          <AccentMaterial color={colour} />
        </mesh>
      )}

      {accessories.bangles &&
        [-1, 1].map((side) => (
          <mesh
            key={`bangle-${side}`}
            position={[side * (fit.shoulder * 0.99 + 0.012), 0.27, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.041, 0.006, 8, 32]} />
            <AccentMaterial color={colour} />
          </mesh>
        ))}

      {accessories.waistBelt && (
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[fit.waist * 1.05, 0.01, 8, 64]} />
          <AccentMaterial color={colour} />
        </mesh>
      )}

      {accessories.veil && (
        <mesh position={[0, 0.68, -0.035]} castShadow>
          <cylinderGeometry
            args={[0.15, 0.26, 0.8, 44, 1, true, Math.PI - 1.35, 2.7]}
          />
          <FabricMaterial
            color="#F8F4ED"
            opacity={0.4}
            side={THREE.DoubleSide}
            roughness={0.34}
          />
        </mesh>
      )}

      {accessories.shoes &&
        [-1, 1].map((side) => (
          <mesh
            key={`shoe-${side}`}
            position={[side * 0.086, -0.82, 0.055]}
            castShadow
          >
            <boxGeometry args={[0.105, 0.055, 0.2]} />
            <AccentMaterial color={colour} metallic={false} />
          </mesh>
        ))}
    </group>
  );
}

function Lehenga({
  fit,
  fabricHex,
  accentHex,
  lehengaStyle,
  dupattaStyle,
  sleeveDesign,
  embroidery,
  jewellery,
  accessories,
}: GarmentProps) {
  const profile = useMemo(() => {
    const waistR = fit.waist * 1.02;
    const hipR = fit.hip;
    const flare =
      lehengaStyle === "Flared"
        ? 3.05
        : lehengaStyle === "Panelled"
          ? 2.65
          : lehengaStyle === "Mermaid"
            ? 2.05
            : 2.4;
    const hemR = hipR * flare;

    if (lehengaStyle === "Mermaid") {
      return [
        new THREE.Vector2(waistR, 0.42),
        new THREE.Vector2(hipR, 0.16),
        new THREE.Vector2(hipR * 1.28, -0.32),
        new THREE.Vector2(hemR, -0.88),
      ];
    }
    return [
      new THREE.Vector2(waistR, 0.42),
      new THREE.Vector2(hipR, 0.16),
      new THREE.Vector2(hipR * 1.5, -0.3),
      new THREE.Vector2(hemR, -0.88),
    ];
  }, [fit, lehengaStyle]);

  const hemR = profile[profile.length - 1].x;

  return (
    <group>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[fit.bust * 0.98, fit.waist * 1.02, 0.34, 32]} />
        <FabricMaterial color={fabricHex} />
      </mesh>
      <Sleeves
        sleeveDesign={sleeveDesign}
        fit={fit}
        fabricHex={fabricHex}
      />

      <mesh castShadow>
        <latheGeometry args={[profile, 48]} />
        <FabricMaterial
          color={fabricHex}
          side={THREE.DoubleSide}
          roughness={0.46}
        />
      </mesh>

      <mesh position={[0, -0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[hemR, 0.012, 10, 80]} />
        <AccentMaterial color={accentHex} />
      </mesh>

      {lehengaStyle === "Panelled" &&
        Array.from({ length: 8 }).map((_, index) => (
          <SkirtSeam
            key={`panel-${index}`}
            profile={profile}
            angle={(index / 8) * Math.PI * 2}
            colour={accentHex}
            thickness={0.005}
          />
        ))}

      <EmbroideryBands
        style={embroidery}
        accentHex={accentHex}
        points={[
          { y: 0.44, radius: radiusAt(profile, 0.44) + 0.006 },
          { y: -0.22, radius: radiusAt(profile, -0.22) + 0.006 },
          { y: -0.72, radius: radiusAt(profile, -0.72) + 0.008 },
        ]}
      />
      <Dupatta
        dupattaStyle={dupattaStyle}
        fabricHex={fabricHex}
        enabled={accessories.dupatta}
      />
      <Accessories
        jewellery={jewellery}
        accessories={accessories}
        fit={fit}
      />
    </group>
  );
}

function Gown({
  fit,
  fabricHex,
  accentHex,
  sleeveDesign,
  dupattaStyle,
  embroidery,
  jewellery,
  accessories,
}: GarmentProps) {
  const profile = useMemo(
    () => [
      new THREE.Vector2(fit.waist * 1.01, 0.34),
      new THREE.Vector2(fit.hip * 1.05, 0.08),
      new THREE.Vector2(fit.hip * 1.75, -0.42),
      new THREE.Vector2(fit.hip * 2.7, -0.88),
    ],
    [fit]
  );
  const hemR = profile[profile.length - 1].x;

  return (
    <group>
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[fit.bust * 0.98, fit.waist, 0.52, 32]} />
        <FabricMaterial color={fabricHex} roughness={0.4} />
      </mesh>
      <Sleeves
        sleeveDesign={sleeveDesign}
        fit={fit}
        fabricHex={fabricHex}
      />
      <mesh castShadow>
        <latheGeometry args={[profile, 48]} />
        <FabricMaterial
          color={fabricHex}
          side={THREE.DoubleSide}
          roughness={0.36}
        />
      </mesh>
      <mesh position={[0, -0.54, 0]} castShadow>
        <cylinderGeometry
          args={[
            radiusAt(profile, -0.2) + 0.012,
            hemR + 0.02,
            0.7,
            44,
            1,
            true,
            Math.PI - 0.85,
            1.7,
          ]}
        />
        <FabricMaterial
          color={lighten(fabricHex, 0.14)}
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[hemR, 0.01, 8, 80]} />
        <AccentMaterial color={accentHex} />
      </mesh>
      <EmbroideryBands
        style={embroidery}
        accentHex={accentHex}
        points={[
          { y: 0.34, radius: radiusAt(profile, 0.34) + 0.006 },
          { y: -0.36, radius: radiusAt(profile, -0.36) + 0.007 },
        ]}
      />
      <Dupatta
        dupattaStyle={dupattaStyle}
        fabricHex={fabricHex}
        enabled={accessories.dupatta}
      />
      <Accessories
        jewellery={jewellery}
        accessories={accessories}
        fit={fit}
      />
    </group>
  );
}

function Saree({
  fit,
  fabricHex,
  accentHex,
  sleeveDesign,
  dupattaStyle,
  embroidery,
  jewellery,
  accessories,
}: GarmentProps) {
  const profile = useMemo(
    () => [
      new THREE.Vector2(fit.waist * 1.03, 0.36),
      new THREE.Vector2(fit.hip, 0.12),
      new THREE.Vector2(fit.hip * 1.65, -0.42),
      new THREE.Vector2(fit.hip * 2.45, -0.88),
    ],
    [fit]
  );
  const hemR = profile[profile.length - 1].x;

  return (
    <group>
      <mesh position={[0, 0.64, 0]} castShadow>
        <cylinderGeometry args={[fit.bust * 0.96, fit.waist * 1.02, 0.28, 32]} />
        <FabricMaterial color={fabricHex} />
      </mesh>
      <Sleeves
        sleeveDesign={sleeveDesign}
        fit={fit}
        fabricHex={fabricHex}
      />
      <mesh castShadow>
        <latheGeometry args={[profile, 48]} />
        <FabricMaterial
          color={fabricHex}
          side={THREE.DoubleSide}
          roughness={0.5}
        />
      </mesh>
      {Array.from({ length: 12 }).map((_, index) => (
        <SkirtSeam
          key={`pleat-${index}`}
          profile={profile}
          angle={(index / 12) * Math.PI * 2}
          colour={lighten(fabricHex, 0.18)}
          metallic={false}
          thickness={0.004}
        />
      ))}
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[fit.waist * 1.04, 0.014, 8, 64]} />
        <AccentMaterial color={accentHex} />
      </mesh>
      {/* pallu draped over the shoulder and down the back */}
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry
          args={[0.2, 0.33, 1.02, 44, 1, true, Math.PI - 0.1, 1]}
        />
        <FabricMaterial
          color={lighten(fabricHex, 0.2)}
          opacity={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[hemR, 0.01, 8, 80]} />
        <AccentMaterial color={accentHex} />
      </mesh>
      <EmbroideryBands
        style={embroidery}
        accentHex={accentHex}
        points={[
          { y: 0.36, radius: radiusAt(profile, 0.36) + 0.006 },
          { y: -0.7, radius: radiusAt(profile, -0.7) + 0.008 },
        ]}
      />
      <Dupatta
        dupattaStyle={dupattaStyle}
        fabricHex={fabricHex}
        enabled={accessories.dupatta}
      />
      <Accessories
        jewellery={jewellery}
        accessories={accessories}
        fit={fit}
      />
    </group>
  );
}

type TransitionPhase = "idle" | "out" | "in";

function Avatar({ ...props }: BridalFitCanvasProps) {
  const group = useRef<THREE.Group>(null);
  const outfitGroup = useRef<THREE.Group>(null);
  const phase = useRef<TransitionPhase>("idle");
  const phaseElapsed = useRef(0);
  const lastToken = useRef(props.transitionToken);
  const latestProps = useRef(props);
  const [displayed, setDisplayed] = useState<GarmentState>(() =>
    readGarmentState(props)
  );

  latestProps.current = props;
  const fit = useMemo(() => deriveFit(props.fitProfile), [props.fitProfile]);
  const heightScale = 1 + (props.fitProfile.heightCm - 165) * 0.004;

  useEffect(() => {
    if (lastToken.current === props.transitionToken) return;
    lastToken.current = props.transitionToken;
    phase.current = "out";
    phaseElapsed.current = 0;
  }, [props.transitionToken]);

  const {
    silhouette,
    fabricHex,
    accentHex,
    lehengaStyle,
    dupattaStyle,
    sleeveDesign,
    embroidery,
    jewellery,
    accessories,
  } = props;

  // Selections that are not part of the animated outfit swap (accessories,
  // and any dress option changed while the model is idle) must reach the
  // model immediately instead of waiting for the next token change.
  useEffect(() => {
    if (phase.current !== "idle") return;
    if (lastToken.current !== props.transitionToken) return;
    const next = readGarmentState(latestProps.current);
    setDisplayed((prev) => (garmentEquals(prev, next) ? prev : next));
  }, [
    silhouette,
    fabricHex,
    accentHex,
    lehengaStyle,
    dupattaStyle,
    sleeveDesign,
    embroidery,
    jewellery,
    accessories,
    props.transitionToken,
  ]);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    let posture = 0;
    let sway = 0;

    if (group.current) {
      group.current.position.y =
        -0.06 + Math.sin(elapsed * 0.8) * 0.005;
    }

    if (phase.current !== "idle" && outfitGroup.current) {
      phaseElapsed.current += delta;

      if (phase.current === "out") {
        const progress = Math.min(phaseElapsed.current / 0.34, 1);
        const eased = progress * progress * (3 - 2 * progress);
        outfitGroup.current.scale.setScalar(1 - 0.09 * eased);
        outfitGroup.current.position.y = -0.07 * eased;
        outfitGroup.current.rotation.z = 0.025 * eased;
        posture = -0.018 * eased;
        sway = -0.035 * eased;

        if (progress >= 1) {
          setDisplayed(readGarmentState(latestProps.current));
          phase.current = "in";
          phaseElapsed.current = 0;
        }
      } else {
        const progress = Math.min(phaseElapsed.current / 1.1, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const settling = Math.sin(progress * Math.PI * 2) * (1 - progress);
        outfitGroup.current.scale.setScalar(0.91 + 0.09 * eased);
        outfitGroup.current.position.y = -0.07 * (1 - eased);
        outfitGroup.current.rotation.z = 0.025 * (1 - eased) + settling * 0.006;
        outfitGroup.current.rotation.y = 0.06 * (1 - eased);
        posture = 0.014 * (1 - eased);
        sway = 0.03 * (1 - eased);

        if (progress >= 1) {
          phase.current = "idle";
          phaseElapsed.current = 0;
          // Catch anything the customer changed while the swap was running.
          const next = readGarmentState(latestProps.current);
          setDisplayed((prev) => (garmentEquals(prev, next) ? prev : next));
        }
      }
    } else if (outfitGroup.current) {
      outfitGroup.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.18);
      outfitGroup.current.position.y *= 0.82;
      outfitGroup.current.rotation.y *= 0.82;
      outfitGroup.current.rotation.z *= 0.82;
    }

    if (group.current) {
      group.current.rotation.z += (posture - group.current.rotation.z) * 0.16;
      group.current.rotation.y += (sway - group.current.rotation.y) * 0.16;
    }
  });

  const garmentProps: GarmentProps = { fit, ...displayed };

  return (
    <group ref={group} position={[0, -0.06, 0]} scale={heightScale}>
      <Mannequin
        skinHex={props.skinHex}
        fit={fit}
        showFitGuides={props.showFitGuides}
      />
      <group ref={outfitGroup}>
        {displayed.silhouette === "gown" ? (
          <Gown {...garmentProps} />
        ) : displayed.silhouette === "saree" ? (
          <Saree {...garmentProps} />
        ) : (
          <Lehenga {...garmentProps} />
        )}
      </group>
    </group>
  );
}

export default function BridalFitCanvas(props: BridalFitCanvasProps) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.8]}
      camera={{ position: [0, 0.5, 5.6], fov: 33 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.82} />
      <hemisphereLight args={["#FFF7EA", "#8A7A6A", 0.5]} />
      <directionalLight position={[3, 5, 4]} intensity={1.3} castShadow />
      <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#FFE7CF" />
      <Suspense fallback={null}>
        <Avatar {...props} />
        <ContactShadows
          position={[0, -0.93, 0]}
          opacity={0.3}
          scale={4.6}
          blur={2.5}
          far={2.4}
          color="#5A4638"
        />
      </Suspense>
      <FittingOrbitControls
        viewAngle={props.viewAngle}
        autoRotate={props.autoRotate}
        zoomCommand={props.zoomCommand}
        onAngleChange={props.onAngleChange}
      />
    </Canvas>
  );
}

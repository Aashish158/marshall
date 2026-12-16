"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

type Silhouette = "lehenga" | "gown" | "saree";

type Look = {
  id: string;
  name: string;
  note: string;
  price: string;
  color: string;
  silhouette: Silhouette;
  image: string;
};

const LOOKS: Look[] = [
  {
    id: "maroon-bridal-lehenga",
    name: "Maroon Bridal Lehenga",
    note: "Heritage Bridal",
    price: "NPR 185,000",
    color: "#6b1f2b",
    silhouette: "lehenga",
    image: "/assets/products/maroon-lehenga-bridal-portrait.png",
  },
  {
    id: "ivory-whisper-gown",
    name: "Ivory Whisper Gown",
    note: "Whisper of Petals",
    price: "NPR 145,000",
    color: "#e8dcc8",
    silhouette: "gown",
    image: "/assets/images/looks/look-01.jpg",
  },
  {
    id: "golden-sangeet-saree",
    name: "Golden Sangeet Saree",
    note: "Sangeet",
    price: "NPR 98,000",
    color: "#c7a45a",
    silhouette: "saree",
    image: "/assets/images/looks/look-02.jpg",
  },
];

function Fabric({ color, roughness = 0.5, metalness = 0.08 }: { color: string; roughness?: number; metalness?: number }) {
  return <meshPhysicalMaterial color={color} roughness={roughness} metalness={metalness} clearcoat={0.12} clearcoatRoughness={0.5} sheen={0.35} sheenColor={color} />;
}
function Skin() {
  return <meshStandardMaterial color="#c9a48a" roughness={0.45} metalness={0.02} />;
}

function Mannequin() {
  return (
    <group>
      <mesh position={[0, 1.62, 0]} castShadow><sphereGeometry args={[0.135, 32, 32]} /><Skin /></mesh>
      <mesh position={[0, 1.45, 0]} castShadow><cylinderGeometry args={[0.055, 0.07, 0.14, 24]} /><Skin /></mesh>
      <mesh position={[0, 1.12, 0]} castShadow><capsuleGeometry args={[0.17, 0.42, 8, 24]} /><Skin /></mesh>
      <mesh position={[0, 1.33, 0]} castShadow><boxGeometry args={[0.42, 0.1, 0.16]} /><Skin /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.26, 1.28, 0]} rotation={[0, 0, s * 0.18]}>
          <mesh position={[0, -0.22, 0]} castShadow><capsuleGeometry args={[0.052, 0.34, 6, 16]} /><Skin /></mesh>
          <mesh position={[s * 0.02, -0.52, 0.02]} castShadow><capsuleGeometry args={[0.045, 0.3, 6, 16]} /><Skin /></mesh>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={`l-${s}`} position={[s * 0.09, 0.55, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow><capsuleGeometry args={[0.075, 0.42, 6, 16]} /><Skin /></mesh>
          <mesh position={[0, -0.72, 0]} castShadow><capsuleGeometry args={[0.06, 0.4, 6, 16]} /><Skin /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.67, -0.02]} castShadow><sphereGeometry args={[0.145, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color="#2a1a14" roughness={0.8} /></mesh>
      <mesh position={[0, 1.45, -0.07]} castShadow><capsuleGeometry args={[0.11, 0.28, 6, 16]} /><meshStandardMaterial color="#2a1a14" roughness={0.85} /></mesh>
    </group>
  );
}

function Lehenga({ color }: { color: string }) {
  const skirt = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!skirt.current) return;
    skirt.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.015;
  });
  return (
    <group>
      <mesh position={[0, 1.16, 0.01]} castShadow><cylinderGeometry args={[0.185, 0.17, 0.42, 32, 1, true]} /><Fabric color={color} roughness={0.42} metalness={0.12} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.22, 1.24, 0]} rotation={[0, 0, s * 0.35]} castShadow><capsuleGeometry args={[0.065, 0.22, 6, 16]} /><Fabric color={color} /></mesh>
      ))}
      <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.17, 0.19, 0.12, 32]} /><meshStandardMaterial color="#c9a24a" roughness={0.25} metalness={0.75} /></mesh>
      <mesh ref={skirt} position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.18, 0.78, 1.15, 48, 1, true]} /><Fabric color={color} /></mesh>
      <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.179, 0.779, 1.15, 48, 1, true]} /><meshStandardMaterial color={color} roughness={0.55} side={THREE.BackSide} /></mesh>
      <mesh position={[0, -0.29, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.78, 0.025, 16, 80]} /><meshStandardMaterial color="#d4af5a" roughness={0.25} metalness={0.8} /></mesh>
      <mesh position={[0.08, 1.05, -0.02]} rotation={[0.15, 0.25, 0.55]} castShadow><planeGeometry args={[0.55, 1.55, 10, 20]} /><meshPhysicalMaterial color={color} transparent opacity={0.55} roughness={0.35} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

function Gown({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 1.12, 0]} castShadow><cylinderGeometry args={[0.175, 0.16, 0.62, 32]} /><Fabric color={color} roughness={0.28} /></mesh>
      <mesh position={[0, 0.22, 0]} castShadow><cylinderGeometry args={[0.16, 0.62, 1.28, 48, 1, true]} /><Fabric color={color} roughness={0.35} /></mesh>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.159, 0.619, 1.28, 48, 1, true]} /><meshStandardMaterial color={color} side={THREE.BackSide} /></mesh>
      <mesh position={[0, -0.1, -0.28]} rotation={[-0.25, 0, 0]} castShadow><planeGeometry args={[0.9, 1.1, 8, 12]} /><meshPhysicalMaterial color={color} roughness={0.38} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

function Saree({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 1.18, 0.01]} castShadow><cylinderGeometry args={[0.18, 0.165, 0.38, 32]} /><Fabric color={color} /></mesh>
      <mesh position={[0, 0.38, 0]} castShadow><cylinderGeometry args={[0.17, 0.52, 1.2, 40, 1, true]} /><Fabric color={color} /></mesh>
      <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.169, 0.519, 1.2, 40, 1, true]} /><meshStandardMaterial color={color} roughness={0.55} side={THREE.BackSide} /></mesh>
      <mesh position={[-0.1, 0.95, 0.06]} rotation={[0.1, 0.2, 0.42]} castShadow><planeGeometry args={[0.52, 1.65, 8, 18]} /><meshPhysicalMaterial color={color} transparent opacity={0.72} roughness={0.35} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.52, 0.02, 16, 80]} /><meshStandardMaterial color="#d4af5a" roughness={0.2} metalness={0.85} /></mesh>
    </group>
  );
}

function Outfit({ silhouette, color }: { silhouette: Silhouette; color: string }) {
  if (silhouette === "lehenga") return <Lehenga color={color} />;
  if (silhouette === "saree") return <Saree color={color} />;
  return <Gown color={color} />;
}

function Avatar({ look }: { look: Look }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y = -0.95 + Math.sin(state.clock.elapsedTime * 0.9) * 0.008;
  });
  return (
    <group ref={group} position={[0, -0.95, 0]}>
      <Mannequin />
      <Outfit silhouette={look.silhouette} color={look.color} />
    </group>
  );
}

export function ModelShowroomSection() {
  const [activeId, setActiveId] = useState(LOOKS[0].id);
  const [webgl, setWebgl] = useState(true);
  const active = useMemo(() => LOOKS.find((l) => l.id === activeId) ?? LOOKS[0], [activeId]);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  return (
    <section className="border-b border-[#E9DFD2] bg-[#F8F4ED] text-[#242020] py-20 sm:py-24 lg:py-28" aria-label="3D model showroom">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-4 text-[11px] font-sans uppercase tracking-[0.24em] text-[#641C32]">Virtual Showroom</p>
            <h2 className="font-editorial text-[clamp(2rem,4.5vw,3.8rem)] font-light leading-[1.05] tracking-[-0.02em] text-[#242020]">
              See the silhouette in <em className="italic text-[#641C32]">motion.</em>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-[#5C5552]">
              Rotate the model, explore the look from every angle, and switch outfits with one click.
            </p>
          </div>
          <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">Drag to rotate · Scroll to zoom</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <div className="relative overflow-hidden border border-[#E9DFD2] bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,#FCF9F4_0%,#F3EDE4_55%,#E8DDD0_100%)] min-h-[560px] sm:min-h-[640px]">
            {webgl ? (
              <Canvas shadows dpr={[1, 1.8]} camera={{ position: [0, 0.85, 3.6], fov: 38 }} gl={{ antialias: true, alpha: true }}>
                <ambientLight intensity={0.75} />
                <hemisphereLight args={["#fff7ea", "#8a7a6a", 0.55]} />
                <directionalLight position={[3, 5, 4]} intensity={1.35} castShadow />
                <directionalLight position={[-4, 3, 2]} intensity={0.55} color="#ffe7cf" />
                <Suspense fallback={null}>
                  <Avatar look={active} />
                  <ContactShadows position={[0, -0.96, 0]} opacity={0.35} scale={5} blur={2.4} far={2.5} color="#5a4638" />
                </Suspense>
                <OrbitControls enablePan={false} minDistance={2.6} maxDistance={4.6} minPolarAngle={Math.PI * 0.28} maxPolarAngle={Math.PI * 0.62} target={[0, 0.45, 0]} enableDamping dampingFactor={0.06} />
              </Canvas>
            ) : (
              <div className="flex h-full min-h-[560px] items-center justify-center p-8">
                <img src={active.image} alt={active.name} className="max-h-[520px] w-auto object-contain" />
              </div>
            )}
            <div className="pointer-events-none absolute left-5 top-5 text-[10px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">360° Interactive</div>
          </div>

          <div className="flex flex-col">
            <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">{active.note}</p>
            <h3 className="mt-3 font-editorial text-[2rem] leading-[1.1] text-[#242020]">{active.name}</h3>
            <p className="mt-3 text-[14px] text-[#5C5552]">{active.price}</p>
            <div className="mt-6 h-px bg-[#E9DFD2]" />

            <p className="mt-6 text-[10px] font-sans uppercase tracking-[0.18em] text-[#7A726D]">Select an outfit</p>
            <div className="mt-4 space-y-3">
              {LOOKS.map((look) => {
                const selected = look.id === active.id;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => setActiveId(look.id)}
                    className={`flex w-full items-center gap-4 border p-3 text-left transition-colors ${selected ? "border-[#641C32] bg-[#FBF7F3]" : "border-[#E9DFD2] bg-transparent hover:border-[#C9BDAA]"}`}
                  >
                    <div className="h-16 w-14 flex-shrink-0 overflow-hidden bg-[#EDE6DB]">
                      <img src={look.image} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-[#242020]">{look.name}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-[#7A726D]">{look.note}</p>
                    </div>
                    <span className="h-4 w-4 rounded-full border border-[#D8CCBC]" style={{ backgroundColor: look.color }} />
                  </button>
                );
              })}
            </div>

            <p className="mt-8 text-[12px] leading-7 text-[#6B6561]">
              For made-to-order sizing and bridal consultations, visit our atelier or book an appointment.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

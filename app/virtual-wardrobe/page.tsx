import React from "react";
import type { Metadata } from "next";
import VirtualWardrobeClient from "@/components/virtual-wardrobe/VirtualWardrobeClient";

export const metadata: Metadata = {
  title: "Virtual Bridal Wardrobe",
  description:
    "Explore Marshall Marsala's 3D virtual bridal fitting room featuring modular couture silhouettes, 360-degree inspection, and bespoke atelier ordering.",
};

export default function VirtualWardrobePage() {
  return <VirtualWardrobeClient />;
}

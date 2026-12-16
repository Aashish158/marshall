import React from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { BridalWardrobeSection } from "@/components/sections/BridalWardrobeSection";
import { ModelShowroomSection } from "@/components/sections/ModelShowroomSection";
import { BrandIntroSection } from "@/components/sections/BrandIntroSection";
import { CollectionSection } from "@/components/sections/CollectionSection";
import { FeaturedLooksSection } from "@/components/sections/FeaturedLooksSection";
import { CraftsmanshipSection } from "@/components/sections/CraftsmanshipSection";
import { CampaignSection } from "@/components/sections/CampaignSection";
import { InstagramGallerySection } from "@/components/sections/InstagramGallerySection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BridalWardrobeSection />
      <ModelShowroomSection />
      <BrandIntroSection />
      <CollectionSection />
      <FeaturedLooksSection />
      <CraftsmanshipSection />
      <CampaignSection />
      <InstagramGallerySection />
    </>
  );
}

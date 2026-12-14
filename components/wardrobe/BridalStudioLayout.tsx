"use client";

import React from "react";

interface BridalStudioLayoutProps {
  leftCollection: React.ReactNode;
  centerStage: React.ReactNode;
  rightPersonalization: React.ReactNode;
}

export function BridalStudioLayout({
  leftCollection,
  centerStage,
  rightPersonalization,
}: BridalStudioLayoutProps) {
  return (
    <div className="mt-10 lg:mt-12 grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-0 lg:grid-cols-[25%_45%_30%] xl:grid-cols-[24%_48%_28%] lg:items-stretch">
      {/* Mobile: #2 | Tablet: Top-Left (5 cols) | Desktop: Left 24% */}
      <div className="order-2 md:order-1 md:col-span-5 lg:order-none lg:col-span-1 lg:pr-8 xl:pr-10 md:pr-6 lg:border-r md:border-r border-[#E9DFD2] pt-8 md:pt-0 border-t md:border-t-0">
        {leftCollection}
      </div>

      {/* Mobile: #1 (Model first) | Tablet: Top-Right (7 cols) | Desktop: Centre 48% */}
      <div className="order-1 md:order-2 md:col-span-7 lg:order-none lg:col-span-1 lg:px-8 xl:px-10 md:pl-6">
        {centerStage}
      </div>

      {/* Mobile: #3 | Tablet: Bottom Full-Width | Desktop: Right 28% */}
      <div className="order-3 md:order-3 md:col-span-12 lg:order-none lg:col-span-1 lg:pl-8 xl:pl-10 lg:border-l border-[#E9DFD2] pt-8 lg:pt-0 md:mt-10 lg:mt-0 border-t lg:border-t-0">
        {rightPersonalization}
      </div>
    </div>
  );
}

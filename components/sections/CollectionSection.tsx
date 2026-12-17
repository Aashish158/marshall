import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { COLLECTIONS } from "@/lib/data/collections";
import { RevealText } from "@/components/animations/RevealText";
import { RevealImage } from "@/components/animations/RevealImage";

export function CollectionSection() {
  return (
    <section
      aria-labelledby="collections-heading"
      className="border-y border-[#E9DFD2] bg-[#E9DFD2]/45 py-24 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between pb-12 lg:pb-16 border-b border-[#641C32]/15">
          <RevealText>
            <h2
              id="collections-heading"
              className="font-editorial text-[clamp(2.2rem,3.6vw,3.35rem)] font-light leading-[1.1] text-[#3D1020]"
            >
              The Collection
            </h2>
            <p className="mt-3 max-w-lg text-sm sm:text-base font-light text-[#242020]/75">
              Four signature chapters of bridal couture, each tailored to order
              through private atelier consultation.
            </p>
          </RevealText>

          <RevealText delay={0.1}>
            <Link
              href="/catalog"
              className="group inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#641C32] hover:text-[#3D1020] transition-colors"
            >
              <span>View Full Catalogue</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.35}
              />
            </Link>
          </RevealText>
        </div>

        {/* Staggered 2-Column Editorial Image Tiles */}
        <div className="mt-14 lg:mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:gap-x-14">
          {COLLECTIONS.map((category, index) => {
            const offsetRightCol = index % 2 === 1 ? "md:mt-14 lg:mt-20" : "";
            return (
              <div key={category.slug} className={offsetRightCol}>
                <Link
                  href={`/catalog?category=${category.slug}`}
                  className="group block"
                >
                  <RevealImage delay={index * 0.06}>
                    <div className="relative aspect-[4/5] lg:aspect-[5/6] w-full overflow-hidden bg-[#3D1020]">
                      <Image
                        src={category.image}
                        alt={category.imageAlt}
                        fill
                        loading={index === 0 ? "eager" : undefined}
                        sizes="(max-width: 768px) 100vw, 46vw"
                        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      {/* Subtle Editorial Veil */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#240B14]/80 via-[#3D1020]/15 to-transparent opacity-85 transition-opacity duration-500 group-hover:opacity-95"
                      />

                      {/* Restrained Editorial Overlay Caption */}
                      <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9 text-[#F8F4ED]">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[#E4D2A8]/90">
                          0{index + 1} · {category.editorialSubtitle}
                        </p>
                        <div className="mt-2.5 flex items-end justify-between gap-4">
                          <h3 className="font-editorial text-3xl sm:text-4xl font-light tracking-[-0.01em] text-[#F8F4ED]">
                            {category.title}
                          </h3>
                          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#F8F4ED] opacity-85 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#E4D2A8]">
                            Explore
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.35} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </RevealImage>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

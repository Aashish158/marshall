"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Bookmark } from "lucide-react";
import { BRIDAL_LOOKS, type BridalLook } from "@/lib/data/looks";
import { useAtelier } from "@/lib/context/AtelierContext";
import { RevealText } from "@/components/animations/RevealText";
import { RevealImage } from "@/components/animations/RevealImage";

function LookPlate({
  look,
  aspectClass,
  sizes,
  loading,
}: {
  look: BridalLook;
  aspectClass: string;
  sizes: string;
  loading?: "eager" | "lazy";
}) {
  const { isLookSaved, toggleSavedLook } = useAtelier();
  const saved = isLookSaved(look.slug);

  return (
    <article className="group">
      <div className="relative">
        <Link href={`/look/${look.slug}`} className="block">
          <RevealImage>
            <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#E9DFD2]`}>
              <Image
                src={look.images[0]}
                alt={look.imageAlts[0]}
                fill
                loading={loading}
                sizes={sizes}
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </RevealImage>
        </Link>

        <button
          type="button"
          onClick={() => toggleSavedLook(look.slug)}
          aria-label={saved ? `Remove ${look.title} from lookbook` : `Save ${look.title} to lookbook`}
          className={`absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center border transition-colors duration-300 cursor-pointer ${
            saved
              ? "border-[#C6A56B] bg-[#3D1020] text-[#E4D2A8]"
              : "border-[#F8F4ED]/60 bg-[#242020]/35 text-[#F8F4ED] hover:bg-[#3D1020] hover:border-[#C6A56B]"
          }`}
        >
          <Bookmark
            className="h-4 w-4"
            strokeWidth={1.4}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 border-b border-[#E9DFD2] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#B98287]">
            {look.archiveCode} · {look.categoryLabel}
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl font-light text-[#242020] group-hover:text-[#641C32] transition-colors">
            <Link href={`/look/${look.slug}`}>{look.title}</Link>
          </h3>
        </div>

        <Link
          href={`/look/${look.slug}`}
          className="mt-1 shrink-0 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#641C32] hover:text-[#3D1020] transition-colors"
        >
          <span>View</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            strokeWidth={1.35}
          />
        </Link>
      </div>
    </article>
  );
}

export function FeaturedLooksSection() {
  const featured = BRIDAL_LOOKS.filter((l) => l.featuredOnHome).slice(0, 6);
  const [look1, look2, look3, look4, look5, look6] = featured;

  return (
    <section
      aria-labelledby="featured-looks-heading"
      className="bg-[#F8F4ED] py-24 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between pb-12 border-b border-[#E9DFD2]">
          <RevealText>
            <h2
              id="featured-looks-heading"
              className="font-editorial text-[clamp(2.2rem,3.6vw,3.35rem)] font-light leading-[1.1] text-[#3D1020]"
            >
              Featured Bridal Looks
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base font-light text-[#242020]/75">
              Curated silhouettes from our bridal archive, crafted to measure in
              pure silks, organzas, and hand-worked velvets.
            </p>
          </RevealText>

          <RevealText delay={0.1}>
            <Link
              href="/catalog"
              className="group inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#641C32] hover:text-[#3D1020] transition-colors"
            >
              <span>Browse All Silhouettes</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.35}
              />
            </Link>
          </RevealText>
        </div>

        {/* Row 1: Hero Editorial Duo (6 cols + 5 cols offset) */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {look1 && (
            <div className="lg:col-span-6">
              <LookPlate
                look={look1}
                aspectClass="aspect-[4/5]"
                sizes="(max-width: 1024px) 100vw, 48vw"
                loading="eager"
              />
            </div>
          )}
          {look2 && (
            <div className="lg:col-span-5 lg:col-start-8 lg:mt-16">
              <LookPlate
                look={look2}
                aspectClass="aspect-[4/5]"
                sizes="(max-width: 1024px) 100vw, 40vw"
                loading="eager"
              />
            </div>
          )}
        </div>

        {/* Row 2: Three Editorial Portrait Plates */}
        <div className="mt-16 lg:mt-24 grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-12">
          {look3 && (
            <div>
              <LookPlate
                look={look3}
                aspectClass="aspect-[3/4]"
                sizes="(max-width: 768px) 100vw, 30vw"
              />
            </div>
          )}
          {look4 && (
            <div className="md:mt-12">
              <LookPlate
                look={look4}
                aspectClass="aspect-[3/4]"
                sizes="(max-width: 768px) 100vw, 30vw"
              />
            </div>
          )}
          {look5 && (
            <div>
              <LookPlate
                look={look5}
                aspectClass="aspect-[3/4]"
                sizes="(max-width: 768px) 100vw, 30vw"
              />
            </div>
          )}
        </div>

        {/* Row 3: Editorial Closing Spotlight for Look 06 */}
        {look6 && (
          <div className="mt-16 lg:mt-24 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:pr-8 order-2 lg:order-1">
              <RevealText>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B98287]">
                  {look6.archiveCode} · {look6.categoryLabel}
                </p>
                <h3 className="mt-3 font-editorial text-3xl sm:text-4xl font-light text-[#3D1020]">
                  {look6.title}
                </h3>
                <p className="mt-4 text-sm sm:text-base leading-relaxed font-light text-[#242020]/80">
                  {look6.description}
                </p>
                <div className="mt-6 text-xs uppercase tracking-[0.16em] text-[#A58A8D]">
                  {look6.fabric}
                </div>
                <div className="mt-8">
                  <Link
                    href={`/look/${look6.slug}`}
                    className="inline-flex items-center gap-3 border border-[#641C32] px-7 py-3.5 text-[11px] uppercase tracking-[0.22em] text-[#641C32] transition-colors hover:bg-[#641C32] hover:text-[#F8F4ED]"
                  >
                    <span>View Look Details</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.35} />
                  </Link>
                </div>
              </RevealText>
            </div>
            <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2">
              <Link href={`/look/${look6.slug}`} className="group block">
                <RevealImage>
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E9DFD2]">
                    <Image
                      src={look6.images[0]}
                      alt={look6.imageAlts[0]}
                      fill
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </RevealImage>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

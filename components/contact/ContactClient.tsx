"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, CheckCircle2, MapPin, Phone, Clock } from "lucide-react";
import { useAtelier } from "@/lib/context/AtelierContext";
import { BRIDAL_LOOKS, getLookBySlug } from "@/lib/data/looks";
import { buildEnquiryRecord, type CoutureEnquiryRecord } from "@/lib/enquiries";
import { INSTAGRAM_PROFILE_URL } from "@/lib/data/social";
import {
  OUTFIT_COLOURS,
  SKIN_TONES,
  WARDROBE_COLLECTIONS,
  WARDROBE_STORAGE_KEY,
  type BridalWardrobeState,
} from "@/lib/data/wardrobe";

export function ContactClient() {
  const searchParams = useSearchParams();
  const { bagItems, recordEnquiry } = useAtelier();

  const lookParam = searchParams.get("look");
  const fromBag = searchParams.get("from") === "bag";
  const fromWardrobe = searchParams.get("from") === "wardrobe";

  const preselectedSlugs = useMemo(() => {
    const set = new Set<string>();
    if (lookParam && getLookBySlug(lookParam)) {
      set.add(lookParam);
    }
    if (fromBag || bagItems.length > 0) {
      bagItems.forEach((b) => set.add(b.slug));
    }
    return Array.from(set);
  }, [lookParam, fromBag, bagItems]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consultationType, setConsultationType] = useState<
    "In-Atelier Fitting" | "Virtual Styling" | "Couture Enquiry"
  >("In-Atelier Fitting");
  const [eventMonth, setEventMonth] = useState("");
  const [selectedLookSlugs, setSelectedLookSlugs] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [wardrobeSummary, setWardrobeSummary] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] =
    useState<CoutureEnquiryRecord | null>(null);

  useEffect(() => {
    if (preselectedSlugs.length > 0) {
      setSelectedLookSlugs(preselectedSlugs);
    }
  }, [preselectedSlugs]);

  useEffect(() => {
    if (!fromWardrobe) return;
    try {
      const raw = localStorage.getItem(WARDROBE_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as BridalWardrobeState;
      const col =
        WARDROBE_COLLECTIONS.find((c) => c.id === saved.selectedCollection)
          ?.name ?? saved.selectedCollection;
      const tone =
        SKIN_TONES.find((t) => t.id === saved.selectedSkinTone)?.name ??
        saved.selectedSkinTone;
      const colour =
        OUTFIT_COLOURS.find((o) => o.id === saved.selectedOutfitColour)?.name ??
        saved.selectedOutfitColour;

      const summary = `Collection: ${col} | Colour: ${colour} | Skin Tone: ${tone} | Lehenga: ${saved.lehengaStyle} | Dupatta: ${saved.dupattaStyle} | Jewellery: ${saved.jewellery} | Sleeves: ${saved.sleeveDesign} | Embroidery: ${saved.embroidery}`;
      setWardrobeSummary(summary);
      setMessage((prev) =>
        prev.trim()
          ? prev
          : `Bridal Wardrobe Preferences:\n${summary}`
      );
    } catch {
      // Ignore storage errors
    }
  }, [fromWardrobe]);

  const toggleReferencedLook = (slug: string) => {
    setSelectedLookSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Please provide your name, email address, and phone number.");
      return;
    }

    const record = buildEnquiryRecord({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      consultationType,
      eventMonth: eventMonth.trim(),
      referencedLooks: selectedLookSlugs,
      message: message.trim(),
    });

    recordEnquiry(record);
    setSubmittedRecord(record);
  };

  return (
    <div className="bg-[#F8F4ED] pt-28 md:pt-36 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <header className="border-b border-[#E9DFD2] pb-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B98287]">
            Private Bridal Appointments
          </p>
          <h1 className="mt-3 font-editorial text-[clamp(2.4rem,4.4vw,3.9rem)] font-light leading-[1.08] text-[#3D1020]">
            The Couture Atelier
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base font-light text-[#242020]/80">
            Every Marshall Marsala bridal silhouette is tailored to your
            celebrations. Reserve an intimate atelier fitting in Kathmandu or a
            virtual styling consultation with our team.
          </p>
        </header>

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Left Atelier Details */}
          <div className="lg:col-span-5 space-y-10">
            <div className="border border-[#E9DFD2] bg-white/55 p-8 space-y-7">
              <div>
                <div className="flex items-center gap-2.5 text-[#641C32]">
                  <MapPin className="h-4 w-4" strokeWidth={1.35} />
                  <h2 className="text-[11px] uppercase tracking-[0.22em]">
                    Kathmandu Flagship Atelier
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#242020]/85 font-light">
                  Marshall Marsala — The Bridal Boutique
                  <br />
                  Nyalma Marg, Dhumbarahi, Kathmandu, Nepal
                </p>
              </div>

              <div className="border-t border-[#E9DFD2] pt-6">
                <div className="flex items-center gap-2.5 text-[#641C32]">
                  <Phone className="h-4 w-4" strokeWidth={1.35} />
                  <h2 className="text-[11px] uppercase tracking-[0.22em]">
                    Appointment Desk
                  </h2>
                </div>
                <p className="mt-2.5 text-sm text-[#242020]/85 font-light space-y-1">
                  <span className="block">+977 9843382227</span>
                  <span className="block">+977 9851356778</span>
                </p>
              </div>

              <div className="border-t border-[#E9DFD2] pt-6">
                <div className="flex items-center gap-2.5 text-[#641C32]">
                  <Clock className="h-4 w-4" strokeWidth={1.35} />
                  <h2 className="text-[11px] uppercase tracking-[0.22em]">
                    Atelier Hours &amp; Lead Time
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#242020]/80 font-light">
                  Sunday – Friday, 10:30 AM – 6:30 PM (By Private Appointment)
                  <br />
                  We recommend initiating bespoke bridal commissions 10–14 weeks
                  prior to your ceremony.
                </p>
              </div>

              <div className="border-t border-[#E9DFD2] pt-6">
                <a
                  href={INSTAGRAM_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#641C32] hover:text-[#3D1020]"
                >
                  <span>Instagram @marshallmarsala</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} />
                </a>
              </div>
            </div>
          </div>

          {/* Right Appointment Form */}
          <div className="lg:col-span-7">
            {submittedRecord ? (
              <div className="border border-[#C6A56B]/60 bg-white/80 p-8 sm:p-12">
                <div className="flex items-center gap-3 text-[#641C32]">
                  <CheckCircle2 className="h-6 w-6" strokeWidth={1.4} />
                  <span className="text-[11px] uppercase tracking-[0.22em]">
                    Request Recorded · {submittedRecord.referenceCode}
                  </span>
                </div>
                <h2 className="mt-4 font-editorial text-3xl sm:text-4xl font-light text-[#3D1020]">
                  Thank You, {submittedRecord.fullName}.
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#242020]/80 font-light">
                  Your{" "}
                  <strong className="font-normal text-[#3D1020]">
                    {submittedRecord.consultationType}
                  </strong>{" "}
                  enquiry has been prepared and saved to your Client Lookbook for
                  this session. For immediate scheduling confirmation, our
                  atelier stylists are available on{" "}
                  <span className="text-[#641C32]">+977 9843382227</span> or via{" "}
                  <a
                    href={INSTAGRAM_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#C6A56B] underline-offset-4"
                  >
                    @marshallmarsala
                  </a>
                  .
                </p>

                {submittedRecord.referencedLooks.length > 0 && (
                  <div className="mt-6 border-t border-[#E9DFD2] pt-5">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#A58A8D]">
                      Referenced Couture Looks
                    </p>
                    <ul className="mt-2.5 space-y-1 text-sm text-[#3D1020]">
                      {submittedRecord.referencedLooks.map((slug) => {
                        const look = getLookBySlug(slug);
                        return (
                          <li key={slug}>
                            {look ? `${look.archiveCode} — ${look.title}` : slug}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="mt-8 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="border border-[#641C32] px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-[#641C32] hover:bg-[#641C32] hover:text-[#F8F4ED] transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                  <Link
                    href="/catalog"
                    className="px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-[#242020] hover:text-[#641C32]"
                  >
                    Return to Catalogue
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border border-[#E9DFD2] bg-white/65 p-7 sm:p-10 space-y-7"
              >
                <div>
                  <h2 className="font-editorial text-3xl font-light text-[#3D1020]">
                    Request an Appointment
                  </h2>
                  <p className="mt-1.5 text-xs text-[#A58A8D]">
                    Please share your ceremony timeline and any preferred silhouettes.
                  </p>
                </div>

                {wardrobeSummary && (
                  <div className="border border-[#C6A56B]/50 bg-[#F8F4ED] p-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#641C32]">
                      Personalised Bridal Wardrobe Brief Attached
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#242020]/80">
                      {wardrobeSummary}
                    </p>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="border border-[#641C32]/40 bg-[#641C32]/5 px-4 py-3 text-sm text-[#641C32]"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-2 w-full border-b border-[#E9DFD2] bg-transparent py-2.5 text-sm text-[#242020] placeholder:text-[#A58A8D] focus:border-[#641C32] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-2 w-full border-b border-[#E9DFD2] bg-transparent py-2.5 text-sm text-[#242020] placeholder:text-[#A58A8D] focus:border-[#641C32] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+977 ..."
                      className="mt-2 w-full border-b border-[#E9DFD2] bg-transparent py-2.5 text-sm text-[#242020] placeholder:text-[#A58A8D] focus:border-[#641C32] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="eventMonth"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]"
                    >
                      Wedding / Event Month
                    </label>
                    <input
                      id="eventMonth"
                      type="text"
                      value={eventMonth}
                      onChange={(e) => setEventMonth(e.target.value)}
                      placeholder="E.g., November 2026"
                      className="mt-2 w-full border-b border-[#E9DFD2] bg-transparent py-2.5 text-sm text-[#242020] placeholder:text-[#A58A8D] focus:border-[#641C32] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Consultation Type */}
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]">
                    Consultation Preference
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {(
                      [
                        "In-Atelier Fitting",
                        "Virtual Styling",
                        "Couture Enquiry",
                      ] as const
                    ).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setConsultationType(type)}
                        className={`border px-4 py-2.5 text-xs tracking-[0.12em] transition-colors cursor-pointer ${
                          consultationType === type
                            ? "border-[#3D1020] bg-[#3D1020] text-[#F8F4ED]"
                            : "border-[#E9DFD2] bg-transparent text-[#242020] hover:border-[#641C32]"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Referenced Silhouettes */}
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]">
                    Silhouettes of Interest (Optional)
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BRIDAL_LOOKS.map((look) => {
                      const active = selectedLookSlugs.includes(look.slug);
                      return (
                        <button
                          key={look.slug}
                          type="button"
                          onClick={() => toggleReferencedLook(look.slug)}
                          className={`border px-3 py-1.5 text-[11px] tracking-[0.06em] transition-colors cursor-pointer ${
                            active
                              ? "border-[#641C32] bg-[#641C32] text-[#F8F4ED]"
                              : "border-[#E9DFD2] bg-transparent text-[#242020]/75 hover:border-[#641C32]"
                          }`}
                        >
                          {look.archiveCode} · {look.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-[11px] uppercase tracking-[0.2em] text-[#641C32]"
                  >
                    Styling Notes or Customisation Requests
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred colours, ceremony setting, or bespoke questions..."
                    className="mt-2 w-full border border-[#E9DFD2] bg-transparent p-3.5 text-sm text-[#242020] placeholder:text-[#A58A8D] focus:border-[#641C32] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#3D1020] px-10 py-4 text-[11px] uppercase tracking-[0.22em] text-[#F8F4ED] hover:bg-[#641C32] transition-colors cursor-pointer"
                >
                  Submit Consultation Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

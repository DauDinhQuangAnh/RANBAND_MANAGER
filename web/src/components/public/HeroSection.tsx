import { ArrowUpRight, MapPin } from "lucide-react";
import { BAND_META } from "@/config/band-data";
import { HeroIntroVideo } from "./HeroIntroVideo";

export function HeroSection() {
  const heroCopy = BAND_META.hero;
  return (
    <section className="indie-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
      <div className="absolute inset-x-0 top-0 h-2.5 bg-[#ff5722]" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="@container space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-[#facc15] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-zinc-900">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {heroCopy.badge}
            </span>
          </div>

          <h1 className="font-display text-[clamp(1.25rem,9.3cqi,3rem)] font-extrabold leading-[1.15] tracking-tight">
            <span className="block">{heroCopy.headlineLines[0]}</span>
            <span className="block">{heroCopy.headlineLines[1]}</span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
            {heroCopy.subtext}
          </p>

          {/* Link-in-Bio Channels */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {BAND_META.channels.facebook.url ? (
              <a
                href={BAND_META.channels.facebook.url}
                target="_blank"
                rel="noreferrer"
                className="indie-btn inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-extrabold text-white"
              >
                <span>{BAND_META.channels.facebook.label}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-zinc-900 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-950">
                <span>{BAND_META.channels.facebook.label}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  {BAND_META.channels.facebook.status}
                </span>
              </span>
            )}

            {BAND_META.channels.tiktok.url ? (
              <a
                href={BAND_META.channels.tiktok.url}
                target="_blank"
                rel="noreferrer"
                className="indie-btn inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-extrabold text-white"
              >
                <span>{BAND_META.channels.tiktok.label}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-zinc-900 bg-zinc-100 px-4 py-2.5 text-sm font-bold text-zinc-900">
                <span>{BAND_META.channels.tiktok.label}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                  {BAND_META.channels.tiktok.status}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Hero Indie Poster Video Card */}
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl border-2 border-zinc-900 bg-orange-100 p-3.5 shadow-[5px_5px_0px_#18181b] sm:p-4">
            <HeroIntroVideo />

            <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
              {BAND_META.pillars.map((pillar) => (
                <span
                  key={pillar}
                  className="rounded-lg border border-zinc-900 bg-white px-2.5 py-1 text-xs font-bold text-zinc-800"
                >
                  {pillar}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Globe, Train, Clock, ArrowUpRight, Sparkles, Compass } from "lucide-react";

type RouteCategory = "All" | "ML-1 Express" | "Thal Belt" | "Interior Sindh" | "Balochistan";

interface RouteItem {
  from: string;
  to: string;
  duration: string;
  distance: string;
  trains: string;
  frequency: string;
  fareFrom: string;
  category: Exclude<RouteCategory, "All">;
}

const ROUTES: RouteItem[] = [
  { from: "Islamabad", to: "Lahore", duration: "4h 15m", distance: "375 km", trains: "Green Line • Subak Kharam", frequency: "Daily • 4 Departures", fareFrom: "PKR 2,400", category: "ML-1 Express" },
  { from: "Lahore", to: "Karachi", duration: "16h 30m", distance: "1,210 km", trains: "Green Line • Business Express", frequency: "Daily • 6 Departures", fareFrom: "PKR 4,800", category: "ML-1 Express" },
  { from: "Rawalpindi", to: "Karachi", duration: "20h 45m", distance: "1,500 km", trains: "Tezgam • Awam Express", frequency: "Daily • 3 Departures", fareFrom: "PKR 5,200", category: "ML-1 Express" },
  { from: "Lahore", to: "Multan", duration: "4h 00m", distance: "340 km", trains: "Musa Pak • Zakariya Express", frequency: "Daily • 5 Departures", fareFrom: "PKR 1,900", category: "ML-1 Express" },
  { from: "Layyah", to: "Bhakkar", duration: "1h 15m", distance: "72 km", trains: "Thal Express", frequency: "Daily • 2 Departures", fareFrom: "PKR 450", category: "Thal Belt" },
  { from: "Bhakkar", to: "Rawalpindi", duration: "6h 40m", distance: "365 km", trains: "Mehr Express", frequency: "Daily • 1 Departure", fareFrom: "PKR 1,650", category: "Thal Belt" },
  { from: "Layyah", to: "Multan", duration: "2h 30m", distance: "135 km", trains: "Thal Express • Shuttle", frequency: "Daily • 2 Departures", fareFrom: "PKR 750", category: "Thal Belt" },
  { from: "Rohri", to: "Karachi", duration: "7h 50m", distance: "478 km", trains: "Sukkur Express • Shah Latif", frequency: "Daily • 4 Departures", fareFrom: "PKR 1,850", category: "Interior Sindh" },
  { from: "Larkana", to: "Hyderabad", duration: "5h 45m", distance: "320 km", trains: "Bolan Mail • Khushhal Khan", frequency: "Daily • 2 Departures", fareFrom: "PKR 1,400", category: "Interior Sindh" },
  { from: "Sukkur", to: "Nawabshah", duration: "3h 15m", distance: "195 km", trains: "Allama Iqbal • Hazara Express", frequency: "Daily • 3 Departures", fareFrom: "PKR 950", category: "Interior Sindh" },
  { from: "Rohri", to: "Quetta", duration: "8h 20m", distance: "385 km", trains: "Jaffar Express", frequency: "Daily • 1 Departure", fareFrom: "PKR 2,800", category: "Balochistan" },
  { from: "Quetta", to: "Sibi", duration: "3h 40m", distance: "145 km", trains: "Jaffar • Bolan Pass Link", frequency: "Daily • 2 Departures", fareFrom: "PKR 1,100", category: "Balochistan" },
];

// Custom Inline SVG Landmark Logos (Zero external images)
function LandmarkFaisalMosque() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <path d="M12 40L32 10L52 40H12Z" stroke="#34D399" strokeWidth="1.8" fill="rgba(16,185,129,0.12)" />
      <path d="M22 40L32 18L42 40" stroke="#6EE7B7" strokeWidth="1.2" opacity="0.8" />
      <line x1="8" y1="40" x2="8" y2="8" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
      <line x1="56" y1="40" x2="56" y2="8" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
      <line x1="4" y1="40" x2="60" y2="40" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LandmarkMinarEPakistan() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <path d="M20 40C24 32 28 22 30 8H34C36 22 40 32 44 40H20Z" stroke="#34D399" strokeWidth="1.8" fill="rgba(16,185,129,0.12)" />
      <path d="M27 28H37M25 34H39" stroke="#6EE7B7" strokeWidth="1.3" />
      <circle cx="32" cy="6" r="2" fill="#ECFDF5" />
      <line x1="12" y1="40" x2="52" y2="40" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LandmarkMazarEQuaid() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <path d="M18 40L21 26H43L46 40H18Z" stroke="#34D399" strokeWidth="1.8" fill="rgba(16,185,129,0.12)" />
      <path d="M22 26C22 15 42 15 42 26" stroke="#6EE7B7" strokeWidth="1.8" fill="rgba(52,211,153,0.15)" />
      <path d="M29 40V32C29 30 35 30 35 32V40" stroke="#10B981" strokeWidth="1.5" />
      <line x1="8" y1="40" x2="56" y2="40" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LandmarkMultanDome() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <path d="M16 40V26H48V40H16Z" stroke="#34D399" strokeWidth="1.8" fill="rgba(16,185,129,0.1)" />
      <path d="M21 26C21 13 43 13 43 26" stroke="#6EE7B7" strokeWidth="1.8" fill="rgba(52,211,153,0.18)" />
      <line x1="32" y1="13" x2="32" y2="8" stroke="#ECFDF5" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="7" r="1.5" fill="#ECFDF5" />
      <line x1="10" y1="40" x2="54" y2="40" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LandmarkBabEKhyber() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <rect x="12" y="20" width="8" height="20" stroke="#34D399" strokeWidth="1.6" fill="rgba(16,185,129,0.12)" />
      <rect x="44" y="20" width="8" height="20" stroke="#34D399" strokeWidth="1.6" fill="rgba(16,185,129,0.12)" />
      <path d="M20 26H44V40H37V31C37 28 27 28 27 31V40H20V26Z" stroke="#6EE7B7" strokeWidth="1.6" fill="rgba(52,211,153,0.1)" />
      <line x1="6" y1="40" x2="58" y2="40" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LandmarkLansdowneBridge() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <path d="M8 34L20 14L32 34L44 14L56 34" stroke="#34D399" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="4" y1="34" x2="60" y2="34" stroke="#6EE7B7" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 34V40M32 34V40M56 34V40" stroke="#10B981" strokeWidth="1.8" />
    </svg>
  );
}

function LandmarkQuettaPass() {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" fill="none">
      <path d="M6 40L22 14L34 30L42 18L58 40H6Z" stroke="#34D399" strokeWidth="1.8" fill="rgba(16,185,129,0.12)" />
      <circle cx="46" cy="12" r="3" fill="#6EE7B7" opacity="0.8" />
    </svg>
  );
}

const LANDMARKS = [
  { city: "Islamabad", spot: "Faisal Mosque", icon: LandmarkFaisalMosque },
  { city: "Lahore", spot: "Minar-e-Pakistan", icon: LandmarkMinarEPakistan },
  { city: "Karachi", spot: "Mazar-e-Quaid", icon: LandmarkMazarEQuaid },
  { city: "Multan", spot: "Shah Rukn-e-Alam", icon: LandmarkMultanDome },
  { city: "Peshawar", spot: "Bab-e-Khyber", icon: LandmarkBabEKhyber },
  { city: "Rohri • Sukkur", spot: "Lansdowne Bridge", icon: LandmarkLansdowneBridge },
  { city: "Quetta", spot: "Bolan Highlands", icon: LandmarkQuettaPass },
];

const CATEGORIES: RouteCategory[] = [
  "All",
  "ML-1 Express",
  "Thal Belt",
  "Interior Sindh",
  "Balochistan",
];

export default function CitiesPage() {
  const [activeCategory, setActiveCategory] = useState<RouteCategory>("All");

  const filteredRoutes = useMemo(() => {
    if (activeCategory === "All") return ROUTES;
    return ROUTES.filter((r) => r.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-[#020604] text-zinc-100 selection:bg-emerald-500 selection:text-[#020604]">
      <Header />

      {/* Top Ambient Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.15)_0%,_rgba(2,6,4,0)_70%)]" />

      <main className="relative z-10 pt-32 pb-24">
        {/* Hero Intro */}
        <section className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-[0.26em] flex items-center gap-2">
              <Globe size={14} /> Intercity Corridors
            </p>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mt-3 leading-[1.08]">
              Connecting Pakistan&apos;s{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Iconic Cities
              </span>
            </h2>
            <p className="text-sm md:text-base text-zinc-400 mt-4 leading-relaxed">
              From the Margalla hills to the Arabian Sea, browse direct express links, travel times, and fares across every major rail corridor.
            </p>
          </div>
        </section>

        {/* Infinite Moving Landmark Banner (Custom Coded SVG Logos) */}
        <section className="mt-14 border-y border-emerald-900/40 bg-[#030e0a]/80 py-6 overflow-hidden">
          <div className="animate-marquee flex items-center gap-12 px-6">
            {[...LANDMARKS, ...LANDMARKS].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${item.city}-${idx}`}
                  className="flex items-center gap-4 shrink-0 px-5 py-3 rounded-2xl border border-emerald-900/40 bg-[#04140f]/60 hover:border-emerald-400/50 transition-all"
                >
                  <Icon />
                  <div>
                    <p className="text-sm font-bold text-white whitespace-nowrap">
                      {item.city}
                    </p>
                    <p className="text-[11px] text-emerald-400/70 whitespace-nowrap">
                      {item.spot}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Corridor Filter + Route Cards */}
        <section className="max-w-7xl mx-auto px-6 mt-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              <Compass size={14} /> Active Corridors
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? "bg-emerald-500 text-[#020604] border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                        : "bg-[#040d0a]/80 text-zinc-400 border-emerald-900/50 hover:border-emerald-500/60 hover:text-emerald-300"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRoutes.map((r) => (
              <article
                key={`${r.from}-${r.to}`}
                className="group p-6 rounded-2xl bg-gradient-to-b from-[#05140f]/90 to-[#020806]/95 border border-emerald-900/40 hover:border-emerald-400/60 hover:-translate-y-0.5 hover:shadow-[0_14px_38px_rgba(16,185,129,0.12)] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/80">
                      {r.category}
                    </span>
                    <span className="text-xs font-medium text-zinc-500">
                      {r.distance}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xl font-extrabold text-white group-hover:text-emerald-200 transition-colors">
                    <Train size={18} className="text-emerald-400 shrink-0" />
                    <span>{r.from}</span>
                    <span className="text-emerald-600">→</span>
                    <span>{r.to}</span>
                  </div>

                  <p className="text-xs text-zinc-400 mt-2">{r.trains}</p>
                  <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1.5">
                    <Clock size={12} className="text-emerald-500/80" />
                    {r.duration} • {r.frequency}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-emerald-900/35 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Starting from
                    </p>
                    <p className="text-base font-extrabold text-emerald-400">
                      {r.fareFrom}
                    </p>
                  </div>

                  <Link
                    href="/#booking"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-950/70 border border-emerald-700/50 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-[#020604] transition-all"
                  >
                    Book
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom Minimal CTA */}
        <section className="max-w-7xl mx-auto px-6 mt-20">
          <div className="rounded-3xl border border-emerald-800/50 bg-gradient-to-r from-[#04140f] via-[#06241b] to-[#04140f] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400 flex items-center gap-1.5">
                <Sparkles size={13} /> Ready to Depart
              </p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mt-2">
                Reserve your seat in seconds.
              </h3>
            </div>
            <Link
              href="/#booking"
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-bold text-sm flex items-center gap-2 shadow-[0_0_25px_rgba(16,185,129,0.28)] transition-all shrink-0"
            >
              Book a Train
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
"use client";

import React, { useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  PAKISTAN_STATIONS,
  SUB_REGION_ORDER,
  RailwayStation,
  SubRegion,
} from "@/data/pakistanStations";
import {
  MapPin,
  Search,
  ExternalLink,
  X,
  TrainFront,
  CheckCircle2,
  Navigation,
} from "lucide-react";

const REGION_META: Record<SubRegion, { subtitle: string }> = {
  "Islamabad & Potohar": { subtitle: "Capital terminals & northern main-line gateways" },
  "Central & Upper Punjab": { subtitle: "High-traffic junctions linking Lahore, Faisalabad & Gujranwala" },
  "South Punjab & Thal Belt": { subtitle: "Multan, Bahawalpur, Layyah, Bhakkar & D.G. Khan corridor" },
  "Karachi & Coastal Sindh": { subtitle: "Southern terminus hubs & port rail connections" },
  "Interior Sindh": { subtitle: "Hyderabad, Rohri, Sukkur, Larkana & Nawabshah main line" },
  "Khyber Pakhtunkhwa": { subtitle: "Peshawar, Nowshera & Hazara foothills stations" },
  Balochistan: { subtitle: "Quetta highland railheads, Sibi & border routes" },
};

export default function StationsPage() {
  const [query, setQuery] = useState("");
  const [activeRegion, setActiveRegion] = useState<SubRegion | "All">("All");
  const [selectedStation, setSelectedStation] = useState<RailwayStation | null>(null);

  const groupedStations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUB_REGION_ORDER.filter(
      (region) => activeRegion === "All" || activeRegion === region
    )
      .map((region) => ({
        region,
        stations: PAKISTAN_STATIONS.filter(
          (s) =>
            s.subRegion === region &&
            (!q ||
              s.city.toLowerCase().includes(q) ||
              s.station.toLowerCase().includes(q) ||
              s.subRegion.toLowerCase().includes(q))
        ),
      }))
      .filter((group) => group.stations.length > 0);
  }, [query, activeRegion]);

  return (
    <div className="min-h-screen bg-[#020604] text-zinc-100 selection:bg-emerald-500 selection:text-[#020604]">
      <Header />

      {/* Ambient Top Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14)_0%,_rgba(2,6,4,0)_70%)]" />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24">
        {/* Hero Header */}
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-[0.26em]">
            National Network Directory
          </p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mt-3 leading-[1.08]">
            Explore Every{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Railway Station
            </span>
          </h2>
          <p className="text-sm md:text-base text-zinc-400 mt-4 leading-relaxed">
            Organized by regional corridors with instant station details and direct Google Maps navigation links.
          </p>
        </div>

        {/* Search + Region Filter Strip */}
        <div className="mt-10 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or station (e.g., Layyah, Rohri, Bhakkar)..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#040d0a]/90 border border-emerald-900/60 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/25 transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(["All", ...SUB_REGION_ORDER] as const).map((region) => {
              const active = activeRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setActiveRegion(region)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    active
                      ? "bg-emerald-500 text-[#020604] border-emerald-400 font-bold shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                      : "bg-[#040d0a]/80 text-zinc-400 border-emerald-900/50 hover:text-emerald-300 hover:border-emerald-600/60"
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Sub-Regional Sections */}
        <div className="mt-16 space-y-20">
          {groupedStations.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#040d0a]/70 border border-emerald-900/40 text-center text-sm text-zinc-400">
              No stations match &ldquo;{query}&rdquo;. Try another city name.
            </div>
          ) : (
            groupedStations.map(({ region, stations }) => (
              <section key={region}>
                {/* Editorial Region Title */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 mb-7 border-b border-emerald-900/40">
                  <div>
                    <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-emerald-100 to-emerald-400 bg-clip-text text-transparent">
                      {region}
                    </h3>
                    <p className="text-xs md:text-sm text-zinc-500 mt-1">
                      {REGION_META[region].subtitle}
                    </p>
                  </div>
                  <span className="text-xs text-emerald-400/80 font-medium tracking-wide">
                    {stations.length} {stations.length === 1 ? "station" : "stations"}
                  </span>
                </div>

                {/* Clean Cards (No 3-letter green capsule) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {stations.map((s) => (
                    <article
                      key={`${s.city}-${s.station}`}
                      className="group relative flex flex-col justify-between p-6 rounded-2xl bg-gradient-to-b from-[#05140f]/90 to-[#020806]/95 border border-emerald-900/40 hover:border-emerald-400/60 hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(16,185,129,0.12)] transition-all duration-300"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug">
                              {s.station}
                            </h4>
                            <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                              <MapPin size={12} className="text-emerald-500 shrink-0" />
                              {s.city}
                            </p>
                          </div>
                          <span className="text-[11px] font-medium text-zinc-500 shrink-0">
                            {s.platforms} Platforms
                          </span>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-6 pt-4 border-t border-emerald-900/30 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedStation(s)}
                          className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                        >
                          View Details →
                        </button>

                        <a
                          href={s.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300 hover:text-emerald-300 transition-colors"
                        >
                          <Navigation size={12} className="text-emerald-500" />
                          Google Maps
                          <ExternalLink size={11} className="opacity-70" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </main>

      {/* Station Details Modal */}
      {selectedStation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setSelectedStation(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl bg-[#03100c] border border-emerald-500/40 shadow-[0_0_60px_rgba(16,185,129,0.22)] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedStation(null)}
              aria-label="Close modal"
              className="absolute top-5 right-5 p-2 rounded-xl bg-emerald-950/70 border border-emerald-800/50 text-zinc-300 hover:text-white hover:border-emerald-400 transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400">
              {selectedStation.subRegion}
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 pr-8">
              {selectedStation.station}
            </h3>
            <p className="text-sm text-zinc-400 mt-1 flex items-center gap-1.5">
              <MapPin size={14} className="text-emerald-400" />
              {selectedStation.city}, {selectedStation.province}
            </p>

            {/* Quick Facts */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="p-4 rounded-2xl bg-[#020604] border border-emerald-900/50">
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                  Platforms
                </p>
                <p className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                  <TrainFront size={16} className="text-emerald-400" />
                  {selectedStation.platforms} Active
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#020604] border border-emerald-900/50">
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                  Province
                </p>
                <p className="text-lg font-bold text-white mt-1">
                  {selectedStation.province}
                </p>
              </div>
            </div>

            {/* Facilities */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                Station Facilities
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedStation.facilities.map((facility) => (
                  <span
                    key={facility}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-800/40 text-xs text-emerald-100"
                  >
                    <CheckCircle2 size={12} className="text-emerald-400" />
                    {facility}
                  </span>
                ))}
              </div>
            </div>

            {/* Google Maps CTA */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a
                href={selectedStation.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(16,185,129,0.28)] transition-all"
              >
                <Navigation size={16} />
                Open in Google Maps
                <ExternalLink size={14} />
              </a>
              <button
                type="button"
                onClick={() => setSelectedStation(null)}
                className="px-5 py-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
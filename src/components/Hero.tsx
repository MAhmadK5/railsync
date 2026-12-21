"use client";

import React from "react";
import { ArrowDown } from "lucide-react";
import TrainTracksBg from "@/components/TrainTracksBg";

export default function Hero() {
  return (
    <section className="relative h-[86vh] min-h-[540px] w-full overflow-hidden border-b border-zinc-800 bg-[#0A0A0B] flex items-center justify-center">
      {/* Shared moving trains canvas */}
      <div className="absolute inset-0 pointer-events-none">
        <TrainTracksBg className="opacity-85" />
      </div>

      {/* Neutral vignette for text legibility */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(10,10,11,0.25)_0%,_rgba(10,10,11,0.88)_100%)]" />

      <div className="relative z-10 text-center px-6 max-w-2xl">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
          RAIL<span className="text-emerald-500">SYNC</span>
        </h1>

        <p className="mt-4 text-sm md:text-base text-zinc-400">
          Pakistan Railways timetable lookup and seat reservations.
        </p>

        <a
          href="#booking"
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm transition-colors"
        >
          Book a seat
          <ArrowDown size={15} />
        </a>
      </div>
    </section>
  );
}
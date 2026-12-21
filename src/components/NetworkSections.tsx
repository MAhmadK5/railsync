"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface CorridorStop {
  id: string;
  city: string;
  station: string;
  mapLabel: string;
  cx: number;
  cy: number;
}

const CORRIDOR_STOPS: CorridorStop[] = [
  {
    id: "isb-rwp",
    city: "Islamabad / Rawalpindi",
    station: "Margalla & Rawalpindi Station",
    mapLabel: "Islamabad / RWP",
    cx: 152,
    cy: 44,
  },
  {
    id: "lhr",
    city: "Lahore",
    station: "Lahore Junction",
    mapLabel: "Lahore",
    cx: 220,
    cy: 112,
  },
  {
    id: "mul",
    city: "Multan",
    station: "Multan Cantt",
    mapLabel: "Multan",
    cx: 156,
    cy: 176,
  },
  {
    id: "khi",
    city: "Karachi",
    station: "Karachi Cantt",
    mapLabel: "Karachi",
    cx: 96,
    cy: 236,
  },
];

export default function NetworkSections() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section id="map" className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
      <div className="rounded-xl border border-zinc-800 bg-[#111113] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left: Copy + Interactive Stop List */}
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div>
            <p className="text-xs font-medium text-zinc-500">ML-1 corridor</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-1.5">
              Main Line network
            </h2>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed max-w-md">
              Primary reservation stops running north to south from Islamabad and
              Rawalpindi through Lahore and Multan down to Karachi Cantt.
            </p>

            {/* Hairline Stop List */}
            <ul className="mt-7 divide-y divide-zinc-800/80 border-t border-b border-zinc-800/80">
              {CORRIDOR_STOPS.map((stop, idx) => {
                const isActive = activeId === stop.id;
                return (
                  <li key={stop.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveId(stop.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onFocus={() => setActiveId(stop.id)}
                      onBlur={() => setActiveId(null)}
                      onClick={() =>
                        setActiveId((prev) => (prev === stop.id ? null : stop.id))
                      }
                      className={`w-full py-3 px-2 -mx-2 rounded-md flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                        isActive ? "bg-zinc-900/70" : "hover:bg-zinc-900/40"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-zinc-500 tabular-nums w-5 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`text-sm font-medium truncate transition-colors ${
                            isActive ? "text-white" : "text-zinc-200"
                          }`}
                        >
                          {stop.city}
                        </span>
                      </div>
                      <span className="text-xs text-zinc-500 truncate shrink-0">
                        {stop.station}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 font-medium text-white hover:text-emerald-400 transition-colors"
            >
              Open full rail map
              <ArrowUpRight size={14} />
            </Link>
            <Link
              href="/stations"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              Browse stations
            </Link>
          </div>
        </div>

        {/* Right: Crisp 45° Transit Schematic */}
        <div className="bg-[#0D0D0F] border-t lg:border-t-0 lg:border-l border-zinc-800 p-6 sm:p-8 lg:p-10 flex items-center justify-center">
          <svg
            viewBox="0 0 420 280"
            className="w-full max-w-[420px] h-auto"
            role="img"
            aria-label="ML-1 rail corridor from Islamabad and Rawalpindi through Lahore and Multan to Karachi Cantt"
          >
            {/* Quiet line label */}
            <text
              x="166"
              y="88"
              fill="#52525b"
              fontSize="10"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
              letterSpacing="0.08em"
            >
              ML-1
            </text>

            {/* Primary 45° schematic spine */}
            <path
              d="M 152 44 L 220 112 L 156 176 L 96 236"
              stroke="#15803D"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Interactive station nodes */}
            {CORRIDOR_STOPS.map((stop) => {
              const isActive = activeId === stop.id;
              const isDimmed = activeId !== null && !isActive;

              return (
                <g
                  key={stop.id}
                  onMouseEnter={() => setActiveId(stop.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={() =>
                    setActiveId((prev) => (prev === stop.id ? null : stop.id))
                  }
                  className="cursor-pointer"
                >
                  {/* Generous invisible hit area */}
                  <circle cx={stop.cx} cy={stop.cy} r="18" fill="transparent" />

                  {/* Station ring */}
                  <circle
                    cx={stop.cx}
                    cy={stop.cy}
                    r={isActive ? 7 : 5.5}
                    fill={isActive ? "#22C55E" : "#0D0D0F"}
                    stroke={isActive ? "#22C55E" : "#FAFAFA"}
                    strokeWidth="2.5"
                    opacity={isDimmed ? 0.45 : 1}
                    style={{ transition: "all 150ms ease" }}
                  />

                  {/* City & station label */}
                  <text
                    x={stop.cx + 18}
                    y={stop.cy - 1}
                    fill={isActive ? "#FFFFFF" : "#E4E4E7"}
                    fontSize="13"
                    fontWeight="600"
                    opacity={isDimmed ? 0.45 : 1}
                    style={{ transition: "opacity 150ms ease" }}
                  >
                    {stop.mapLabel}
                  </text>
                  <text
                    x={stop.cx + 18}
                    y={stop.cy + 14}
                    fill={isActive ? "#A1A1AA" : "#71717A"}
                    fontSize="11"
                    opacity={isDimmed ? 0.4 : 1}
                    style={{ transition: "opacity 150ms ease" }}
                  >
                    {stop.station}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
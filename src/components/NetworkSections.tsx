"use client";

import React from "react";
import { MapPin, Train, Briefcase, ArrowUpRight, Compass, Globe } from "lucide-react";

const stations = [
  { name: "Margalla Station", city: "Islamabad", region: "North Zone", platforms: 6, code: "ISB" },
  { name: "Lahore Junction", city: "Lahore", region: "Central Zone", platforms: 12, code: "LHR" },
  { name: "Karachi Cantt", city: "Karachi", region: "South Zone", platforms: 10, code: "KHI" },
  { name: "Rawalpindi Station", city: "Rawalpindi", region: "North Zone", platforms: 8, code: "RWP" },
];

const routes = [
  { from: "Islamabad", to: "Lahore", duration: "4h 15m", trains: "Green Line • Subak Kharam" },
  { from: "Lahore", to: "Karachi", duration: "16h 30m", trains: "Green Line Express" },
  { from: "Rawalpindi", to: "Karachi", duration: "20h 45m", trains: "Tezgam • Awam Express" },
  { from: "Lahore", to: "Multan", duration: "4h 00m", trains: "Musa Pak • Zakariya" },
];

const careers = [
  { role: "Railway Systems Engineer", location: "Islamabad", type: "Full-time" },
  { role: "Station Operations Lead", location: "Lahore", type: "Full-time" },
  { role: "Distributed Database Architect", location: "Karachi / Remote", type: "Full-time" },
];

export default function NetworkSections() {
  return (
    <div className="space-y-24 pb-16">

      {/* Stylized Network Map */}
      <section id="map" className="max-w-7xl mx-auto px-6">
        <div className="rounded-3xl border border-emerald-900/40 bg-gradient-to-br from-[#04140f] to-[#020604] p-8 md:p-12 overflow-hidden relative">
          <div className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center relative z-10">
            <div>
              <p className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Compass size={14} /> Network Map
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">
                Regional Rail Corridor
              </h2>
              <p className="text-sm text-zinc-400 mt-4 leading-relaxed max-w-md">
                Three regional reservation hubs—Islamabad/Rawalpindi, Lahore, and Karachi—linked seamlessly across Pakistan&apos;s main line.
              </p>
            </div>

            {/* Minimal SVG Corridor Map */}
            <svg viewBox="0 0 420 260" className="w-full h-auto">
              <defs>
                <linearGradient id="corridor" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6EE7B7" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <path
                d="M90 45 C140 85, 220 95, 240 130 S170 205, 110 225"
                stroke="url(#corridor)"
                strokeWidth="3"
                fill="none"
                strokeDasharray="6 6"
              />
              {[
                { cx: 90, cy: 45, label: "Islamabad / RWP" },
                { cx: 240, cy: 130, label: "Lahore Junction" },
                { cx: 185, cy: 182, label: "Multan" },
                { cx: 110, cy: 225, label: "Karachi Cantt" },
              ].map((node) => (
                <g key={node.label}>
                  <circle cx={node.cx} cy={node.cy} r="10" fill="rgba(16,185,129,0.2)" />
                  <circle cx={node.cx} cy={node.cy} r="4.5" fill="#34D399" />
                  <text
                    x={node.cx + 16}
                    y={node.cy + 4}
                    fill="#ECFDF5"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      
    </div>
  );
}
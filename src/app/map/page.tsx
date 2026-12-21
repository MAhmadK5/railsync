"use client";

import React, { useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Compass, MapPin, ExternalLink, Navigation, TrainFront } from "lucide-react";

type CorridorId = "ALL" | "ML1" | "ML2" | "ML3" | "ML4" | "BRANCH";

interface MapNode {
  id: string;
  label: string;
  city: string;
  province: string;
  x: number;
  y: number;
  corridors: CorridorId[];
  major?: boolean;
  labelOffset?: { dx: number; dy: number; anchor?: "start" | "middle" | "end" };
}

interface CorridorMeta {
  id: CorridorId;
  name: string;
  desc: string;
  color: string;
}

const CORRIDORS: CorridorMeta[] = [
  { id: "ALL", name: "Full Network", desc: "All Pakistan Railways main & branch lines", color: "#10B981" },
  { id: "ML1", name: "ML-1 Main Line", desc: "Karachi → Lahore → Rawalpindi → Peshawar", color: "#34D399" },
  { id: "ML2", name: "ML-2 Thal & West", desc: "Kotri → Larkana → Layyah → Bhakkar → Attock", color: "#2DD4BF" },
  { id: "ML3", name: "ML-3 Quetta Line", desc: "Rohri → Jacobabad → Sibi → Quetta → Chaman", color: "#6EE7B7" },
  { id: "ML4", name: "ML-4 Iran Line", desc: "Quetta → Spezand → Nushki → Taftan", color: "#059669" },
  { id: "BRANCH", name: "Branch Corridors", desc: "Faisalabad, Sargodha, Sialkot & Mirpur Khas", color: "#14B8A6" },
];

const NODES: MapNode[] = [
  // North / KPK / ICT
  { id: "psh", label: "Peshawar Cantt", city: "Peshawar", province: "KPK", x: 540, y: 80, corridors: ["ML1"], major: true, labelOffset: { dx: -14, dy: -8, anchor: "end" } },
  { id: "nws", label: "Nowshera", city: "Nowshera", province: "KPK", x: 590, y: 90, corridors: ["ML1"], labelOffset: { dx: 12, dy: -8, anchor: "start" } },
  { id: "atk", label: "Attock City", city: "Attock", province: "Punjab", x: 630, y: 112, corridors: ["ML1", "ML2"], major: true, labelOffset: { dx: -12, dy: 4, anchor: "end" } },
  { id: "isb", label: "Islamabad / RWP", city: "Rawalpindi", province: "ICT / Punjab", x: 690, y: 130, corridors: ["ML1"], major: true, labelOffset: { dx: 14, dy: -6, anchor: "start" } },
  { id: "jhm", label: "Jhelum", city: "Jhelum", province: "Punjab", x: 725, y: 185, corridors: ["ML1"], labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "llm", label: "Lala Musa", city: "Lala Musa", province: "Punjab", x: 740, y: 225, corridors: ["ML1", "BRANCH"], labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "skt", label: "Sialkot", city: "Sialkot", province: "Punjab", x: 820, y: 215, corridors: ["BRANCH"], labelOffset: { dx: 12, dy: 4, anchor: "start" } },
  { id: "nrw", label: "Narowal", city: "Narowal", province: "Punjab", x: 840, y: 260, corridors: ["BRANCH"], labelOffset: { dx: 12, dy: 4, anchor: "start" } },
  { id: "gwl", label: "Gujranwala", city: "Gujranwala", province: "Punjab", x: 760, y: 270, corridors: ["ML1"], labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "lhr", label: "Lahore Junction", city: "Lahore", province: "Punjab", x: 775, y: 315, corridors: ["ML1", "BRANCH"], major: true, labelOffset: { dx: 15, dy: 5, anchor: "start" } },

  // Central Punjab & Branch
  { id: "sgd", label: "Sargodha", city: "Sargodha", province: "Punjab", x: 650, y: 245, corridors: ["BRANCH"], labelOffset: { dx: 0, dy: -14, anchor: "middle" } },
  { id: "fsd", label: "Faisalabad", city: "Faisalabad", province: "Punjab", x: 675, y: 320, corridors: ["BRANCH"], major: true, labelOffset: { dx: -12, dy: -10, anchor: "end" } },
  { id: "shr", label: "Shorkot", city: "Shorkot", province: "Punjab", x: 630, y: 380, corridors: ["BRANCH"], labelOffset: { dx: -12, dy: 4, anchor: "end" } },
  { id: "shw", label: "Sahiwal", city: "Sahiwal", province: "Punjab", x: 710, y: 385, corridors: ["ML1"], labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "khw", label: "Khanewal", city: "Khanewal", province: "Punjab", x: 650, y: 440, corridors: ["ML1", "BRANCH"], major: true, labelOffset: { dx: 14, dy: 4, anchor: "start" } },

  // ML-2 Thal Belt & South Punjab
  { id: "mwl", label: "Mianwali", city: "Mianwali", province: "Punjab", x: 560, y: 215, corridors: ["ML2"], labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "kdn", label: "Kundian", city: "Kundian", province: "Punjab", x: 552, y: 255, corridors: ["ML2", "BRANCH"], labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "bhk", label: "Bhakkar", city: "Bhakkar", province: "Punjab", x: 535, y: 315, corridors: ["ML2"], major: true, labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "lyh", label: "Layyah", city: "Layyah", province: "Punjab", x: 528, y: 375, corridors: ["ML2"], major: true, labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "kad", label: "Kot Addu", city: "Kot Addu", province: "Punjab", x: 530, y: 430, corridors: ["ML2"], labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "dgk", label: "D.G. Khan", city: "Dera Ghazi Khan", province: "Punjab", x: 475, y: 455, corridors: ["ML2"], labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "mlt", label: "Multan Cantt", city: "Multan", province: "Punjab", x: 595, y: 465, corridors: ["ML1"], major: true, labelOffset: { dx: 0, dy: 20, anchor: "middle" } },
  { id: "bwp", label: "Bahawalpur", city: "Bahawalpur", province: "Punjab", x: 580, y: 525, corridors: ["ML1"], major: true, labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "ryk", label: "Rahim Yar Khan", city: "Rahim Yar Khan", province: "Punjab", x: 520, y: 585, corridors: ["ML1"], labelOffset: { dx: 14, dy: 4, anchor: "start" } },

  // Balochistan (ML-3 & ML-4)
  { id: "chm", label: "Chaman", city: "Chaman", province: "Balochistan", x: 255, y: 270, corridors: ["ML3"], labelOffset: { dx: 0, dy: -14, anchor: "middle" } },
  { id: "qta", label: "Quetta", city: "Quetta", province: "Balochistan", x: 285, y: 340, corridors: ["ML3", "ML4"], major: true, labelOffset: { dx: 14, dy: -6, anchor: "start" } },
  { id: "spz", label: "Spezand", city: "Spezand", province: "Balochistan", x: 295, y: 380, corridors: ["ML3", "ML4"], labelOffset: { dx: 12, dy: 4, anchor: "start" } },
  { id: "sbi", label: "Sibi Junction", city: "Sibi", province: "Balochistan", x: 365, y: 445, corridors: ["ML3"], major: true, labelOffset: { dx: 12, dy: -8, anchor: "start" } },
  { id: "nsh", label: "Nushki", city: "Nushki", province: "Balochistan", x: 215, y: 420, corridors: ["ML4"], labelOffset: { dx: 0, dy: -12, anchor: "middle" } },
  { id: "dlb", label: "Dalbandin", city: "Dalbandin", province: "Balochistan", x: 135, y: 465, corridors: ["ML4"], labelOffset: { dx: 0, dy: -12, anchor: "middle" } },
  { id: "tft", label: "Taftan", city: "Taftan", province: "Balochistan", x: 65, y: 485, corridors: ["ML4"], labelOffset: { dx: 0, dy: 20, anchor: "middle" } },

  // Interior & Coastal Sindh
  { id: "jcb", label: "Jacobabad", city: "Jacobabad", province: "Sindh", x: 405, y: 540, corridors: ["ML2", "ML3"], major: true, labelOffset: { dx: -14, dy: -6, anchor: "end" } },
  { id: "rhr", label: "Rohri / Sukkur", city: "Rohri", province: "Sindh", x: 465, y: 615, corridors: ["ML1", "ML3"], major: true, labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "lrk", label: "Larkana", city: "Larkana", province: "Sindh", x: 385, y: 625, corridors: ["ML2"], major: true, labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "ddu", label: "Dadu", city: "Dadu", province: "Sindh", x: 365, y: 685, corridors: ["ML2"], labelOffset: { dx: -14, dy: 4, anchor: "end" } },
  { id: "nwsb", label: "Nawabshah", city: "Nawabshah", province: "Sindh", x: 440, y: 695, corridors: ["ML1"], labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "ktr", label: "Kotri", city: "Kotri", province: "Sindh", x: 365, y: 745, corridors: ["ML1", "ML2"], labelOffset: { dx: -14, dy: -4, anchor: "end" } },
  { id: "hyd", label: "Hyderabad", city: "Hyderabad", province: "Sindh", x: 410, y: 750, corridors: ["ML1", "BRANCH"], major: true, labelOffset: { dx: 14, dy: 4, anchor: "start" } },
  { id: "mpk", label: "Mirpur Khas", city: "Mirpur Khas", province: "Sindh", x: 485, y: 750, corridors: ["BRANCH"], labelOffset: { dx: 12, dy: 4, anchor: "start" } },
  { id: "khi", label: "Karachi Cantt", city: "Karachi", province: "Sindh", x: 300, y: 795, corridors: ["ML1"], major: true, labelOffset: { dx: 0, dy: 24, anchor: "middle" } },
];

const EDGES: { from: string; to: string; corridor: CorridorId }[] = [
  // ML-1
  { from: "psh", to: "nws", corridor: "ML1" },
  { from: "nws", to: "atk", corridor: "ML1" },
  { from: "atk", to: "isb", corridor: "ML1" },
  { from: "isb", to: "jhm", corridor: "ML1" },
  { from: "jhm", to: "llm", corridor: "ML1" },
  { from: "llm", to: "gwl", corridor: "ML1" },
  { from: "gwl", to: "lhr", corridor: "ML1" },
  { from: "lhr", to: "shw", corridor: "ML1" },
  { from: "shw", to: "khw", corridor: "ML1" },
  { from: "khw", to: "mlt", corridor: "ML1" },
  { from: "mlt", to: "bwp", corridor: "ML1" },
  { from: "bwp", to: "ryk", corridor: "ML1" },
  { from: "ryk", to: "rhr", corridor: "ML1" },
  { from: "rhr", to: "nwsb", corridor: "ML1" },
  { from: "nwsb", to: "hyd", corridor: "ML1" },
  { from: "hyd", to: "ktr", corridor: "ML1" },
  { from: "ktr", to: "khi", corridor: "ML1" },

  // ML-2 (Thal Belt / Layyah / Bhakkar / Interior Sindh West)
  { from: "atk", to: "mwl", corridor: "ML2" },
  { from: "mwl", to: "kdn", corridor: "ML2" },
  { from: "kdn", to: "bhk", corridor: "ML2" },
  { from: "bhk", to: "lyh", corridor: "ML2" },
  { from: "lyh", to: "kad", corridor: "ML2" },
  { from: "kad", to: "dgk", corridor: "ML2" },
  { from: "dgk", to: "jcb", corridor: "ML2" },
  { from: "jcb", to: "lrk", corridor: "ML2" },
  { from: "lrk", to: "ddu", corridor: "ML2" },
  { from: "ddu", to: "ktr", corridor: "ML2" },

  // ML-3 (Rohri -> Quetta -> Chaman)
  { from: "rhr", to: "jcb", corridor: "ML3" },
  { from: "jcb", to: "sbi", corridor: "ML3" },
  { from: "sbi", to: "spz", corridor: "ML3" },
  { from: "spz", to: "qta", corridor: "ML3" },
  { from: "qta", to: "chm", corridor: "ML3" },

  // ML-4 (Iran Line)
  { from: "spz", to: "nsh", corridor: "ML4" },
  { from: "nsh", to: "dlb", corridor: "ML4" },
  { from: "dlb", to: "tft", corridor: "ML4" },

  // Branch Corridors
  { from: "llm", to: "skt", corridor: "BRANCH" },
  { from: "skt", to: "nrw", corridor: "BRANCH" },
  { from: "nrw", to: "lhr", corridor: "BRANCH" },
  { from: "kdn", to: "sgd", corridor: "BRANCH" },
  { from: "sgd", to: "fsd", corridor: "BRANCH" },
  { from: "fsd", to: "lhr", corridor: "BRANCH" },
  { from: "fsd", to: "shr", corridor: "BRANCH" },
  { from: "shr", to: "khw", corridor: "BRANCH" },
  { from: "hyd", to: "mpk", corridor: "BRANCH" },
];

export default function MapPage() {
  const [activeCorridor, setActiveCorridor] = useState<CorridorId>("ALL");
  const [selectedNode, setSelectedNode] = useState<MapNode | null>(
    NODES.find((n) => n.id === "isb") || null
  );

  const nodeMap = useMemo(() => {
    const m = new Map<string, MapNode>();
    NODES.forEach((n) => m.set(n.id, n));
    return m;
  }, []);

  const isEdgeActive = (corridor: CorridorId) =>
    activeCorridor === "ALL" || activeCorridor === corridor;

  const isNodeActive = (node: MapNode) =>
    activeCorridor === "ALL" || node.corridors.includes(activeCorridor);

  const activeMeta = CORRIDORS.find((c) => c.id === activeCorridor) || CORRIDORS[0];

  const getMapUrl = (node: MapNode) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${node.city} Railway Station Pakistan`
    )}`;

  return (
    <div className="min-h-screen bg-[#020604] text-zinc-100 selection:bg-emerald-500 selection:text-[#020604]">
      <Header />

      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14)_0%,_rgba(2,6,4,0)_70%)]" />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24">
        {/* Title */}
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-[0.26em] flex items-center gap-2">
            <Compass size={14} /> National Rail Topology
          </p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mt-3 leading-[1.08]">
            Pakistan Railways{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Corridor Map
            </span>
          </h2>
          <p className="text-sm md:text-base text-zinc-400 mt-4 leading-relaxed">
            Explore ML-1, the Thal/West ML-2 corridor through Layyah &amp; Bhakkar, the Balochistan highlands, and Interior Sindh branch lines. Click any station node for details and Google Maps directions.
          </p>
        </div>

        {/* Corridor Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {CORRIDORS.map((c) => {
            const active = activeCorridor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCorridor(c.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-emerald-500 text-[#020604] border-emerald-400 shadow-[0_0_22px_rgba(16,185,129,0.3)]"
                    : "bg-[#040d0a]/80 text-zinc-400 border-emerald-900/60 hover:border-emerald-500/60 hover:text-emerald-300"
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        {/* Main Grid: Vast Interactive SVG Map + Selected Node Inspector */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Map Container */}
          <div className="lg:col-span-9 rounded-3xl border border-emerald-900/50 bg-gradient-to-br from-[#04140f] via-[#020806] to-[#020604] p-4 sm:p-6 overflow-x-auto shadow-[0_0_50px_rgba(4,78,59,0.18)]">
            <div className="flex items-center justify-between mb-3 px-2">
              <span className="text-xs font-semibold text-emerald-300">
                {activeMeta.name} — <span className="text-zinc-500 font-normal">{activeMeta.desc}</span>
              </span>
              <span className="text-[11px] text-zinc-500 hidden sm:inline">
                {NODES.length} major nodes plotted
              </span>
            </div>

            <svg
              viewBox="0 0 920 860"
              className="w-full min-w-[680px] h-auto select-none"
            >
              <defs>
                <filter id="nodeGlow" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(16,185,129,0.04)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>

              {/* Subtle Blueprint Grid */}
              <rect width="920" height="860" fill="url(#grid)" rx="16" />

              {/* Province Watermark Labels */}
              <text x="640" y="360" fill="rgba(16,185,129,0.05)" fontSize="42" fontWeight="800" letterSpacing="8">
                PUNJAB
              </text>
              <text x="390" y="700" fill="rgba(16,185,129,0.05)" fontSize="38" fontWeight="800" letterSpacing="8">
                SINDH
              </text>
              <text x="135" y="385" fill="rgba(16,185,129,0.05)" fontSize="34" fontWeight="800" letterSpacing="6">
                BALOCHISTAN
              </text>
              <text x="530" y="55" fill="rgba(16,185,129,0.06)" fontSize="24" fontWeight="800" letterSpacing="6">
                KPK
              </text>

              {/* Corridor Edges */}
              {EDGES.map((edge) => {
                const a = nodeMap.get(edge.from);
                const b = nodeMap.get(edge.to);
                if (!a || !b) return null;
                const active = isEdgeActive(edge.corridor);
                const meta = CORRIDORS.find((c) => c.id === edge.corridor);
                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={active ? meta?.color || "#10B981" : "#1f2937"}
                    strokeWidth={
                      edge.corridor === "ML1"
                        ? active
                          ? 4
                          : 1.5
                        : active
                        ? 2.6
                        : 1.2
                    }
                    strokeDasharray={edge.corridor === "BRANCH" ? "5 5" : undefined}
                    strokeLinecap="round"
                    opacity={active ? 0.85 : 0.25}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* Station Nodes */}
              {NODES.map((node) => {
                const active = isNodeActive(node);
                const selected = selectedNode?.id === node.id;
                const dx = node.labelOffset?.dx ?? 12;
                const dy = node.labelOffset?.dy ?? 4;
                const anchor = node.labelOffset?.anchor ?? "start";

                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer group"
                    opacity={active ? 1 : 0.25}
                  >
                    {selected && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={15}
                        fill="rgba(52,211,153,0.18)"
                        stroke="#34D399"
                        strokeWidth={1.5}
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.major ? 9 : 6}
                      fill={selected ? "rgba(52,211,153,0.35)" : "rgba(16,185,129,0.16)"}
                    />
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.major ? 4.8 : 3.4}
                      fill={selected ? "#ECFDF5" : node.major ? "#34D399" : "#10B981"}
                      filter={selected || node.major ? "url(#nodeGlow)" : undefined}
                    />
                    <text
                      x={node.x + dx}
                      y={node.y + dy}
                      textAnchor={anchor}
                      fill={selected ? "#FFFFFF" : node.major ? "#ECFDF5" : "#9CA3AF"}
                      fontSize={node.major ? 12 : 10.5}
                      fontWeight={selected || node.major ? 700 : 500}
                      className="transition-colors group-hover:fill-emerald-300"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Side Station Inspector Panel */}
          <aside className="lg:col-span-3 p-6 rounded-3xl bg-gradient-to-b from-[#04140f]/95 to-[#020806]/95 border border-emerald-900/50 sticky top-24">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-4">
              <TrainFront size={14} /> Station Details
            </div>

            {selectedNode ? (
              <div>
                <h3 className="text-2xl font-extrabold text-white leading-tight">
                  {selectedNode.label}
                </h3>
                <p className="text-xs text-zinc-400 mt-1.5 flex items-center gap-1.5">
                  <MapPin size={13} className="text-emerald-400" />
                  {selectedNode.city}, {selectedNode.province}
                </p>

                <div className="mt-5 pt-5 border-t border-emerald-900/40">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    Connected Corridors
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.corridors.map((cid) => {
                      const meta = CORRIDORS.find((c) => c.id === cid);
                      return (
                        <span
                          key={cid}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-800/50 text-emerald-300"
                        >
                          {meta?.name || cid}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <a
                  href={getMapUrl(selectedNode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all"
                >
                  <Navigation size={14} />
                  Open in Google Maps
                  <ExternalLink size={12} />
                </a>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">
                Click any glowing station node on the map to inspect its corridors and open it in Google Maps.
              </p>
            )}

            {/* Compact Legend */}
            <div className="mt-8 pt-5 border-t border-emerald-900/40 space-y-2.5 text-[11px] text-zinc-400">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-[3px] rounded bg-emerald-400" />
                <span>ML-1 Main Line (Karachi–Peshawar)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-[2px] rounded bg-teal-400" />
                <span>ML-2 / ML-3 / ML-4 Regional Lines</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 border-t-2 border-dashed border-teal-500" />
                <span>Branch Lines</span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
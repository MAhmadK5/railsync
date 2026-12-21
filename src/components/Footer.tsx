"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowUp,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";

function RailSyncFooterLogo() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="fTrainGrad" x1="4" y1="10" x2="36" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="11"
        fill="#03120c"
        stroke="rgba(16,185,129,0.35)"
        strokeWidth="1.2"
      />
      <path
        d="M9 24.5H27.5C31.8 24.5 34.5 22.8 35 20.5C35.4 18.8 33.4 16.3 29.8 14.5C27.2 13.2 23.8 12.5 20 12.5H12.5C10.5 12.5 9 14 9 16V24.5Z"
        fill="url(#fTrainGrad)"
      />
      <path
        d="M25.5 14.4C28.4 14.8 31.2 16.1 32.5 18H26.5C25.7 18 25 17.3 25 16.5V14.4H25.5Z"
        fill="#022c22"
      />
      <rect x="12" y="15.5" width="4.5" height="2.6" rx="1" fill="#ECFDF5" opacity="0.9" />
      <rect x="18" y="15.5" width="4.5" height="2.6" rx="1" fill="#ECFDF5" opacity="0.75" />
      <circle cx="33.2" cy="21" r="1.4" fill="#ECFDF5" />
      <line x1="6" y1="28.5" x2="34" y2="28.5" stroke="#34D399" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden border-t border-emerald-500/20 bg-[#010402] text-zinc-400">
      {/* Glowing Top Hairline Accent */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-[1px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent" />
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[240px] bg-emerald-500/10 blur-[130px] rounded-full" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-6">
        {/* Top Row: Brand Statement + Live Route Alerts Input */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-emerald-900/40">
          <div className="lg:col-span-6 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <RailSyncFooterLogo />
              <span className="text-xl font-extrabold tracking-tight text-white">
                RAIL<span className="text-emerald-400">SYNC</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Next-generation railway reservation and seat management engineered for precision, speed, and zero-conflict nationwide travel across Pakistan.
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] font-medium text-emerald-300/90 bg-emerald-950/50 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              All regional corridors operational
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center lg:items-end">
            <div className="w-full max-w-md">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5 mb-2">
                <Sparkles size={13} /> Timetable & Fare Alerts
              </p>
              <p className="text-xs text-zinc-500 mb-4">
                Get instant notifications for Eid special trains, schedule shifts, and new routes.
              </p>

              {subscribed ? (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 text-sm text-emerald-300">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>You&apos;re subscribed to RailSync alerts.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#040d0a] border border-emerald-900/60 focus-within:border-emerald-400/70 transition-all"
                >
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-bold text-xs flex items-center gap-1 shrink-0 transition-all cursor-pointer"
                  >
                    Notify Me
                    <ArrowUpRight size={14} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Middle Row: 4-Column Architectural Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#booking" className="hover:text-emerald-400 transition-colors">
                  Book a Ticket
                </Link>
              </li>
              <li>
                <Link href="/stations" className="hover:text-emerald-400 transition-colors">
                  Stations Directory
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-emerald-400 transition-colors">
                  Network Map
                </Link>
              </li>
              <li>
                <Link href="/cities" className="hover:text-emerald-400 transition-colors">
                  Connecting Cities
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-4">
              Corridors
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/map" className="hover:text-emerald-400 transition-colors">
                  ML-1 Main Line
                </Link>
              </li>
              <li>
                <Link href="/cities" className="hover:text-emerald-400 transition-colors">
                  Thal Belt (Layyah–Bhakkar)
                </Link>
              </li>
              <li>
                <Link href="/cities" className="hover:text-emerald-400 transition-colors">
                  Interior Sindh
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-emerald-400 transition-colors">
                  Quetta &amp; Balochistan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/careers" className="hover:text-emerald-400 transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/stations" className="hover:text-emerald-400 transition-colors">
                  Regional Hubs
                </Link>
              </li>
              <li>
                <Link href="/#booking" className="hover:text-emerald-400 transition-colors">
                  Pay on Arrival Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-4">
              Head Office
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Margalla Terminal, Islamabad, Pakistan</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-emerald-400 shrink-0" />
                <span>support@railsync.pk</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-emerald-400 shrink-0" />
                <span>+92 (51) 111-724-579</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Meta Bar + Scroll To Top */}
        <div className="pt-6 border-t border-emerald-900/35 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} RailSync Pakistan. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <span>Next.js • Supabase PostgreSQL</span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-800/50 text-emerald-300 hover:bg-emerald-500 hover:text-[#020604] transition-all cursor-pointer"
            >
              Top
              <ArrowUp size={13} />
            </button>
          </div>
        </div>

        {/* 2027 Flagship Oversized Wordmark Watermark */}
        <div className="pointer-events-none select-none overflow-hidden mt-8 -mb-4 text-center">
          <p className="text-[18vw] sm:text-[15vw] lg:text-[185px] font-extrabold leading-[0.8] tracking-[-0.04em] bg-gradient-to-b from-emerald-400/20 via-emerald-900/10 to-transparent bg-clip-text text-transparent">
            RAILSYNC
          </p>
        </div>
      </div>
    </footer>
  );
}
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

function RailSyncLogo() {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-300 group-hover:scale-105"
    >
      <defs>
        <linearGradient id="trainGrad" x1="4" y1="10" x2="36" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="railGrad" x1="2" y1="30" x2="38" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
          <stop offset="50%" stopColor="#34D399" stopOpacity="1" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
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
      <line x1="6" y1="15" x2="12" y2="15" stroke="#34D399" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      <line x1="4" y1="20" x2="10" y2="20" stroke="#10B981" strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
      <path
        d="M9 24.5H27.5C31.8 24.5 34.5 22.8 35 20.5C35.4 18.8 33.4 16.3 29.8 14.5C27.2 13.2 23.8 12.5 20 12.5H12.5C10.5 12.5 9 14 9 16V24.5Z"
        fill="url(#trainGrad)"
      />
      <path
        d="M25.5 14.4C28.4 14.8 31.2 16.1 32.5 18H26.5C25.7 18 25 17.3 25 16.5V14.4H25.5Z"
        fill="#022c22"
      />
      <rect x="12" y="15.5" width="4.5" height="2.6" rx="1" fill="#ECFDF5" opacity="0.9" />
      <rect x="18" y="15.5" width="4.5" height="2.6" rx="1" fill="#ECFDF5" opacity="0.75" />
      <circle cx="33.2" cy="21" r="1.4" fill="#ECFDF5" filter="url(#glow)" />
      <line x1="5" y1="28.5" x2="35" y2="28.5" stroke="url(#railGrad)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const navLinks = [
  { label: "Booking", href: "/#booking" },
  { label: "Stations", href: "/stations" },
  { label: "Map", href: "/map" },
  { label: "Cities", href: "/cities" },
  { label: "Careers", href: "/careers" },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/#booking") return pathname === "/";
    return pathname === href;
  };

  return (
    <header
      className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "top-4 px-4 sm:px-6" : "top-0 px-6 sm:px-10"
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
          scrolled
            ? "max-w-5xl rounded-2xl border border-emerald-500/25 bg-[#020806]/75 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.65),0_0_25px_rgba(16,185,129,0.08)] px-4 sm:px-6 py-2.5"
            : "max-w-7xl border border-transparent bg-transparent py-5"
        }`}
      >
        <Link href="/" className="flex items-center gap-3 group">
          <RailSyncLogo />
          <div className="leading-none">
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              RAIL<span className="text-emerald-400">SYNC</span>
            </h1>
            <p className="text-[9px] text-emerald-300/60 uppercase tracking-[0.26em] mt-1">
              Pakistan Rail
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`transition-colors ${
                isActive(link.href)
                  ? "text-emerald-400 font-semibold"
                  : "text-zinc-300 hover:text-emerald-400"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#booking"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.28)] transition-all"
          >
            Reserve
            <ArrowUpRight size={14} />
          </Link>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg text-emerald-300 hover:bg-emerald-950/60 transition-colors"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden mt-2 max-w-5xl mx-auto rounded-2xl border border-emerald-500/20 bg-[#020806]/95 backdrop-blur-2xl p-4 flex flex-col gap-3 text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                isActive(link.href)
                  ? "bg-emerald-950/70 text-emerald-400 font-semibold"
                  : "text-zinc-300 hover:bg-emerald-950/60 hover:text-emerald-400"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
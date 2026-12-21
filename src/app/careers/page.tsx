"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  ArrowUpRight,
  X,
  CheckCircle2,
  Upload,
  Sparkles,
  ShieldCheck,
  Cpu,
  TrainFront,
  Building2,
} from "lucide-react";

type Department =
  | "All"
  | "Engineering"
  | "Infrastructure"
  | "Operations"
  | "Safety"
  | "Design";

interface JobRole {
  id: string;
  title: string;
  department: Exclude<Department, "All">;
  location: string;
  mode: "On-site" | "Hybrid" | "Remote";
  type: "Full-time" | "Contract" | "Internship";
  salary: string;
  experience: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

interface SubmittedApp {
  appId: string;
  jobId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  portfolio: string;
  resumeName: string;
  submittedAt: string;
}

const JOBS: JobRole[] = [
  {
    id: "db-arch-01",
    title: "Distributed Database Architect",
    department: "Engineering",
    location: "Karachi / Remote",
    mode: "Remote",
    type: "Full-time",
    salary: "PKR 280k – 420k",
    experience: "3+ years",
    summary:
      "Lead high-concurrency PostgreSQL & Supabase transaction design powering zero-conflict nationwide seat reservations.",
    responsibilities: [
      "Architect regional fragmentation across Islamabad, Lahore, and Karachi nodes.",
      "Optimize atomic booking RPCs, indexing strategies, and row-level locking.",
      "Build automated audit-log pipelines and disaster-recovery drills.",
    ],
    requirements: [
      "Deep expertise in PostgreSQL, ACID transactions, and query tuning (EXPLAIN).",
      "Experience with Supabase, high-throughput APIs, and distributed systems.",
      "Strong grasp of deadlock prevention and concurrency control.",
    ],
  },
  {
    id: "fs-dev-02",
    title: "Full-Stack Next.js Engineer",
    department: "Engineering",
    location: "Islamabad",
    mode: "Hybrid",
    type: "Full-time",
    salary: "PKR 180k – 290k",
    experience: "2+ years",
    summary:
      "Craft blazing-fast booking flows, real-time seat maps, and station dashboards using Next.js, TypeScript, and Tailwind CSS.",
    responsibilities: [
      "Build accessible, responsive interfaces for passenger and clerk portals.",
      "Integrate real-time seat inventory updates via Supabase channels.",
      "Maintain high Lighthouse performance and clean component architecture.",
    ],
    requirements: [
      "Strong proficiency in React, Next.js App Router, and TypeScript.",
      "Comfortable designing relational schemas and calling RPC endpoints.",
      "Eye for modern dark-mode UI and smooth micro-interactions.",
    ],
  },
  {
    id: "sys-eng-03",
    title: "Railway Systems Engineer",
    department: "Infrastructure",
    location: "Islamabad / RWP",
    mode: "On-site",
    type: "Full-time",
    salary: "PKR 210k – 330k",
    experience: "3+ years",
    summary:
      "Modernize track-side scheduling systems, depot telemetry, and ML-1 corridor reliability across the Potohar zone.",
    responsibilities: [
      "Coordinate train timing synchronization with regional station dispatchers.",
      "Evaluate signaling integrations and predictive maintenance workflows.",
      "Document operational SLAs for peak Eid and holiday schedules.",
    ],
    requirements: [
      "Degree in Electrical, Computer, or Civil/Transport Engineering.",
      "Experience with industrial telemetry or fleet scheduling software.",
      "Willingness to conduct occasional site visits along the northern corridor.",
    ],
  },
  {
    id: "ops-lead-04",
    title: "Station Operations Lead",
    department: "Operations",
    location: "Lahore",
    mode: "On-site",
    type: "Full-time",
    salary: "PKR 160k – 240k",
    experience: "4+ years",
    summary:
      "Oversee daily passenger flow, platform coordination, and on-arrival ticket verification at Lahore Junction.",
    responsibilities: [
      "Manage counter clerks handling pay-on-arrival boarding passes and refunds.",
      "Monitor live departure punctuality and platform turnarounds.",
      "Resolve escalations smoothly during peak travel rushes.",
    ],
    requirements: [
      "Proven leadership in transport, hospitality, or large-venue operations.",
      "Comfort with digital ticketing dashboards and daily reconciliation.",
      "Strong communication skills in English and Urdu.",
    ],
  },
  {
    id: "sig-spec-05",
    title: "Signal & Telemetry Specialist",
    department: "Safety",
    location: "Rawalpindi",
    mode: "On-site",
    type: "Full-time",
    salary: "PKR 150k – 230k",
    experience: "2+ years",
    summary:
      "Ensure fail-safe signaling integrity, real-time hazard alerts, and station-to-train communications.",
    responsibilities: [
      "Perform scheduled diagnostics on track circuits and digital relays.",
      "Collaborate with engineering to surface real-time safety logs.",
      "Maintain strict compliance with national rail safety standards.",
    ],
    requirements: [
      "Background in telecommunications, electronics, or railway signaling.",
      "High attention to detail and calm incident-response mindset.",
    ],
  },
  {
    id: "ui-des-06",
    title: "Product Designer (Transit UX)",
    department: "Design",
    location: "Lahore / Remote",
    mode: "Remote",
    type: "Contract",
    salary: "PKR 140k – 210k",
    experience: "2+ years",
    summary:
      "Shape effortless ticket booking, bogie seat selection, and wayfinding experiences for millions of Pakistani travelers.",
    responsibilities: [
      "Design mobile-first booking journeys and crisp printable e-tickets.",
      "Maintain the RailSync design system across web and station kiosks.",
      "Run quick usability sessions with passengers from diverse regions.",
    ],
    requirements: [
      "Strong Figma portfolio showcasing complex workflows made simple.",
      "Understanding of contrast, typography, and accessible UI states.",
    ],
  },
];

const DEPARTMENTS: Department[] = [
  "All",
  "Engineering",
  "Infrastructure",
  "Operations",
  "Safety",
  "Design",
];

const PERKS = [
  { icon: Cpu, title: "Modern Stack", desc: "Next.js, PostgreSQL, real-time concurrency & cloud infrastructure." },
  { icon: ShieldCheck, title: "High Impact", desc: "Build mission-critical transit systems serving routes nationwide." },
  { icon: TrainFront, title: "Free Rail Pass", desc: "Complimentary intercity travel privileges across Pakistan Railways." },
  { icon: Building2, title: "Flexible Culture", desc: "Remote & hybrid options across Islamabad, Lahore, and Karachi." },
];

export default function CareersPage() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState<Department>("All");
  const [activeJob, setActiveJob] = useState<JobRole | null>(null);
  const [modalView, setModalView] = useState<"details" | "apply" | "success">("details");

  // Application Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [latestApp, setLatestApp] = useState<SubmittedApp | null>(null);

  // Persisted applications tracker
  const [applications, setApplications] = useState<SubmittedApp[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("railsync_applications");
      if (saved) setApplications(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOBS.filter((job) => {
      const matchDept = department === "All" || job.department === department;
      const matchQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.summary.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [query, department]);

  const hasApplied = (jobId: string) => applications.some((a) => a.jobId === jobId);

  const openJobModal = (job: JobRole) => {
    setActiveJob(job);
    setModalView("details");
    setLatestApp(null);
  };

  const closeModal = () => {
    setActiveJob(null);
    setModalView("details");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setResumeName(file.name);
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;

    setSubmitting(true);
    setTimeout(() => {
      const newApp: SubmittedApp = {
        appId: `APP-${Math.floor(100000 + Math.random() * 900000)}`,
        jobId: activeJob.id,
        jobTitle: activeJob.title,
        fullName,
        email,
        phone,
        city,
        portfolio,
        resumeName: resumeName || "Not attached",
        submittedAt: new Date().toLocaleString(),
      };

      const updated = [newApp, ...applications];
      setApplications(updated);
      try {
        localStorage.setItem("railsync_applications", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }

      setLatestApp(newApp);
      setSubmitting(false);
      setModalView("success");

      // Reset form
      setFullName("");
      setEmail("");
      setPhone("");
      setCity("");
      setPortfolio("");
      setCoverNote("");
      setResumeName("");
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#020604] text-zinc-100 selection:bg-emerald-500 selection:text-[#020604]">
      <Header />

      {/* Top Ambient Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.16)_0%,_rgba(2,6,4,0)_70%)]" />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24">
        {/* Hero */}
        <section className="max-w-3xl">
          <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-[0.26em] flex items-center gap-2">
            <Briefcase size={14} /> Build the Future of Rail
          </p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mt-3 leading-[1.08]">
            Careers at{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
              RailSync
            </span>
          </h2>
          <p className="text-sm md:text-base text-zinc-400 mt-4 leading-relaxed">
            Join engineers, designers, and operations leaders building zero-conflict reservation systems and modern railway infrastructure across Pakistan.
          </p>
        </section>

        {/* Quick Perks Grid */}
        <section className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PERKS.map((p) => (
            <div
              key={p.title}
              className="p-5 rounded-2xl bg-[#040d0a]/80 border border-emerald-900/40 backdrop-blur-md"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-3">
                <p.icon size={18} />
              </div>
              <h3 className="text-sm font-bold text-white">{p.title}</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </section>

        {/* Search & Department Filter Bar */}
        <section className="mt-16 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, city, or skill..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#040d0a]/90 border border-emerald-900/60 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/25 transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => {
              const active = department === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDepartment(dept)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? "bg-emerald-500 text-[#020604] border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                      : "bg-[#040d0a]/80 text-zinc-400 border-emerald-900/50 hover:border-emerald-500/60 hover:text-emerald-300"
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </section>

        {/* Open Positions List */}
        <section className="mt-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
            <span>
              Showing <span className="text-emerald-400 font-semibold">{filteredJobs.length}</span>{" "}
              open {filteredJobs.length === 1 ? "position" : "positions"}
            </span>
            {applications.length > 0 && (
              <span className="text-emerald-300 font-medium">
                {applications.length} {applications.length === 1 ? "application" : "applications"} submitted
              </span>
            )}
          </div>

          {filteredJobs.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#040d0a]/70 border border-emerald-900/40 text-center text-sm text-zinc-400">
              No roles match your current search. Try clearing the filters.
            </div>
          ) : (
            filteredJobs.map((job) => {
              const applied = hasApplied(job.id);
              return (
                <article
                  key={job.id}
                  onClick={() => openJobModal(job)}
                  className="group p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-[#04140f]/90 via-[#030e0a]/95 to-[#04140f]/90 border border-emerald-900/45 hover:border-emerald-400/60 hover:shadow-[0_10px_35px_rgba(16,185,129,0.12)] transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-emerald-400">
                        {job.department}
                      </span>
                      <span className="text-emerald-800">•</span>
                      <span className="text-zinc-400 flex items-center gap-1">
                        <MapPin size={12} className="text-emerald-500" />
                        {job.location} ({job.mode})
                      </span>
                      <span className="text-emerald-800">•</span>
                      <span className="text-zinc-400 flex items-center gap-1">
                        <Clock size={12} className="text-emerald-500" />
                        {job.type}
                      </span>
                      {applied && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-semibold">
                          <CheckCircle2 size={11} /> Applied
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {job.summary}
                    </p>
                  </div>

                  <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                    <span className="text-sm font-extrabold text-emerald-300">
                      {job.salary}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openJobModal(job);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-950/80 border border-emerald-600/50 text-xs font-bold text-emerald-200 group-hover:bg-emerald-500 group-hover:text-[#020604] group-hover:border-emerald-400 transition-all cursor-pointer"
                    >
                      {applied ? "View Details" : "View Role & Apply"}
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Submitted Applications Tracker */}
        {applications.length > 0 && (
          <section className="mt-16">
            <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-400 mb-4 flex items-center gap-2">
              <Sparkles size={14} /> Your Submitted Applications
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {applications.map((app) => (
                <div
                  key={app.appId}
                  className="p-5 rounded-2xl bg-[#040d0a]/80 border border-emerald-900/50 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{app.jobTitle}</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {app.fullName} • {app.resumeName}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{app.submittedAt}</p>
                  </div>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0">
                    {app.appId}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ROLE DETAILS & LIVE APPLICATION MODAL */}
      {activeJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#03100c] border border-emerald-500/40 shadow-[0_0_60px_rgba(16,185,129,0.22)] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 rounded-xl bg-emerald-950/70 border border-emerald-800/50 text-zinc-300 hover:text-white hover:border-emerald-400 transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* DETAILS VIEW */}
            {modalView === "details" && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                  {activeJob.department} • {activeJob.type}
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 pr-8">
                  {activeJob.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-2">
                  {activeJob.location} ({activeJob.mode}) • {activeJob.experience} •{" "}
                  <span className="text-emerald-300 font-semibold">{activeJob.salary}</span>
                </p>

                <p className="text-sm text-zinc-300 mt-5 leading-relaxed">
                  {activeJob.summary}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                    Responsibilities
                  </h4>
                  <ul className="space-y-2 text-sm text-zinc-300">
                    {activeJob.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                    Requirements
                  </h4>
                  <ul className="space-y-2 text-sm text-zinc-300">
                    {activeJob.requirements.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 size={15} className="text-teal-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setModalView("apply")}
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-extrabold text-sm shadow-[0_0_25px_rgba(16,185,129,0.28)] transition-all cursor-pointer"
                  >
                    Apply for This Position →
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-5 py-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {/* APPLICATION FORM VIEW */}
            {modalView === "apply" && (
              <form onSubmit={handleSubmitApplication} className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                    Job Application
                  </p>
                  <h3 className="text-2xl font-extrabold text-white mt-1 pr-8">
                    {activeJob.title}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-emerald-200/70 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-emerald-200/70 mb-1.5">
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-emerald-200/70 mb-1.5">
                      Phone *
                    </label>
                    <input
                      required
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-emerald-200/70 mb-1.5">
                      City *
                    </label>
                    <input
                      required
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Islamabad"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-emerald-200/70 mb-1.5">
                    LinkedIn / GitHub / Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Resume Upload */}
                <div>
                  <label className="block text-xs text-emerald-200/70 mb-1.5">
                    Resume / CV (PDF, DOCX)
                  </label>
                  <label className="flex items-center justify-center gap-2.5 px-4 py-4 rounded-xl bg-[#020604] border border-dashed border-emerald-700/70 hover:border-emerald-400 text-xs text-zinc-300 cursor-pointer transition-all">
                    <Upload size={16} className="text-emerald-400" />
                    <span>{resumeName || "Click to attach your CV file"}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs text-emerald-200/70 mb-1.5">
                    Short Cover Note
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Tell us why you'd be a great fit..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400 resize-none"
                  />
                </div>

                <div className="pt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalView("details")}
                    className="px-4 py-3 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-extrabold text-sm shadow-[0_0_25px_rgba(16,185,129,0.3)] transition-all cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? "Submitting Application..." : "Submit Application"}
                  </button>
                </div>
              </form>
            )}

            {/* SUCCESS VIEW */}
            {modalView === "success" && latestApp && (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-400 flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 size={32} />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
                  Application Received
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  Thank you, {latestApp.fullName}!
                </h3>
                <p className="text-sm text-zinc-400 mt-3 max-w-md mx-auto">
                  Your application for{" "}
                  <span className="text-white font-semibold">{latestApp.jobTitle}</span>{" "}
                  has been saved. Use the tracking ID below for reference.
                </p>

                <div className="mt-6 inline-block px-5 py-2.5 rounded-full bg-[#020604] border border-emerald-500/40 text-emerald-300 font-bold text-sm tracking-wider">
                  {latestApp.appId}
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-bold text-sm cursor-pointer"
                  >
                    Back to Careers
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

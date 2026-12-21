"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import TrainTracksBg from "@/components/TrainTracksBg";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

const ADMIN_EMAIL = "admin@railsync.pk";
const ADMIN_PASSWORD = "railsync2026";

interface StationRow {
  station_id: number;
  station_name: string;
  city: string;
  province: string;
}

interface TrainRow {
  train_id: number;
  train_name: string;
  train_type: string;
  total_seats: number;
}

interface TripRow {
  trip_id: number;
  departure_time: string;
  arrival_time: string;
  fare: number;
  train?: { train_name?: string; train_type?: string } | null;
  origin?: { city?: string; station_name?: string } | null;
  dest?: { city?: string; station_name?: string } | null;
}

interface BookingRow {
  booking_id: number;
  trip_id: number;
  bogie_class: string;
  seat_number: string;
  travel_date: string;
  amount: number;
  status: string;
  created_at: string;
  passenger?: {
    full_name?: string;
    cnic?: string;
    phone?: string;
  } | null;
  trip?: {
    departure_time?: string;
    train?: { train_name?: string } | null;
    origin?: { city?: string } | null;
    dest?: { city?: string } | null;
  } | null;
}

const formatTime = (timeStr?: string) => {
  if (!timeStr) return "—";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [stations, setStations] = useState<StationRow[]>([]);
  const [trains, setTrains] = useState<TrainRow[]>([]);
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"bookings" | "routes" | "fleet">("bookings");
  const [bookingSearch, setBookingSearch] = useState("");

  // Add Train Form
  const [trainName, setTrainName] = useState("");
  const [trainType, setTrainType] = useState("Express");
  const [totalSeats, setTotalSeats] = useState("300");

  // Schedule Trip Form
  const [tripTrainId, setTripTrainId] = useState("");
  const [originId, setOriginId] = useState("");
  const [destId, setDestId] = useState("");
  const [depTime, setDepTime] = useState("08:00");
  const [arrTime, setArrTime] = useState("13:00");
  const [fare, setFare] = useState("2500");

  useEffect(() => {
    document.title = "RailSync — Admin Panel";
    if (sessionStorage.getItem("railsync_admin_auth") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      loginEmail.trim().toLowerCase() === ADMIN_EMAIL &&
      loginPassword === ADMIN_PASSWORD
    ) {
      sessionStorage.setItem("railsync_admin_auth", "true");
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("Incorrect email or password.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("railsync_admin_auth");
    setIsAuthenticated(false);
    setLoginPassword("");
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [stationsRes, trainsRes, tripsRes, bookingsRes] = await Promise.all([
      supabase.from("station").select("*").order("city", { ascending: true }),
      supabase.from("train").select("*").order("train_id", { ascending: false }),
      supabase
        .from("trip")
        .select(`
          trip_id,
          departure_time,
          arrival_time,
          fare,
          train:train_id (train_name, train_type),
          origin:origin_id (city, station_name),
          dest:dest_id (city, station_name)
        `)
        .order("trip_id", { ascending: false }),
      supabase
        .from("booking")
        .select(`
          booking_id,
          trip_id,
          bogie_class,
          seat_number,
          travel_date,
          amount,
          status,
          created_at,
          passenger ( full_name, cnic, phone ),
          trip (
            departure_time,
            train:train_id ( train_name ),
            origin:origin_id ( city ),
            dest:dest_id ( city )
          )
        `)
        .order("booking_id", { ascending: false })
        .limit(50),
    ]);

    if (stationsRes.data) {
      const s = stationsRes.data as StationRow[];
      setStations(s);
      if (s[0]) setOriginId((prev) => prev || String(s[0].station_id));
      if (s[1]) setDestId((prev) => prev || String(s[1].station_id));
    }
    if (trainsRes.data) {
      const tr = trainsRes.data as TrainRow[];
      setTrains(tr);
      if (tr[0]) setTripTrainId((prev) => prev || String(tr[0].train_id));
    }
    if (tripsRes.data) setTrips(tripsRes.data as unknown as TripRow[]);
    if (bookingsRes.data) setBookings(bookingsRes.data as unknown as BookingRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  const handleAddTrain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trainName.trim()) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from("train").insert([
      {
        train_name: trainName.trim(),
        train_type: trainType,
        total_seats: Number(totalSeats) || 300,
      },
    ]);

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setTrainName("");
      setTotalSeats("300");
      setMessage({ type: "ok", text: "Train added to fleet." });
      fetchData();
    }
    setSaving(false);
  };

  const handleAddTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripTrainId || !originId || !destId) return;
    if (originId === destId) {
      setMessage({ type: "err", text: "Departure and destination must differ." });
      return;
    }

    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from("trip").insert([
      {
        train_id: Number(tripTrainId),
        origin_id: Number(originId),
        dest_id: Number(destId),
        departure_time: depTime,
        arrival_time: arrTime,
        fare: Number(fare) || 2000,
      },
    ]);

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: "Route added and available for booking." });
      fetchData();
    }
    setSaving(false);
  };

  const handleDeleteTrain = async (trainId: number) => {
    if (!confirm("Remove this train and its scheduled routes?")) return;
    const { error } = await supabase.from("train").delete().eq("train_id", trainId);
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: "Train removed." });
      fetchData();
    }
  };

  const handleDeleteTrip = async (tripId: number) => {
    if (!confirm("Remove this scheduled route?")) return;
    const { error } = await supabase.from("trip").delete().eq("trip_id", tripId);
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: "Route removed." });
      fetchData();
    }
  };

  const handleUpdateBookingStatus = async (
    bookingId: number,
    newStatus: "CONFIRMED" | "CANCELLED"
  ) => {
    const { error } = await supabase
      .from("booking")
      .update({ status: newStatus })
      .eq("booking_id", bookingId);

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({
        type: "ok",
        text: `RS-${String(bookingId).padStart(5, "0")} set to ${newStatus.toLowerCase()}.`,
      });
      fetchData();
    }
  };

  // ==================== SHARED MOVING TRAINS BACKDROP ====================
  const background = (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <TrainTracksBg className="opacity-35" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(10,10,11,0.35)_0%,_rgba(10,10,11,0.88)_100%)]" />
    </div>
  );

  // ==================== LOGIN SCREEN ====================
  if (!isAuthenticated) {
    return (
      <main className="relative min-h-screen bg-[#0A0A0B] flex items-center justify-center px-5 py-16">
        {background}

        <div className="relative z-10 w-full max-w-sm rounded-xl bg-[#111113]/85 backdrop-blur-md border border-zinc-800 p-7">
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mb-5"
            >
              <ArrowLeft size={13} />
              Back to RailSync
            </Link>

            <p className="text-2xl font-bold tracking-tight text-white">
              RAIL<span className="text-emerald-500">SYNC</span>
            </p>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-1">
              <Lock size={12} />
              <span>Admin Panel</span>
            </div>
          </div>

          {loginError && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-950/50 border border-red-900/60 text-xs text-red-300">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@railsync.pk"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0B]/90 border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0B]/90 border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Sign in
            </button>
          </form>

          <p className="text-xs text-zinc-500 mt-6 tabular-nums">
            Demo: <span className="text-zinc-300">admin@railsync.pk</span> /{" "}
            <span className="text-zinc-300">railsync2026</span>
          </p>
        </div>
      </main>
    );
  }

  // ==================== METRICS ====================
  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const totalRevenue = confirmedBookings.reduce(
    (sum, b) => sum + (Number(b.amount) || 0),
    0
  );

  const filteredBookings = bookings.filter((b) => {
    const q = bookingSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.passenger?.full_name?.toLowerCase().includes(q) ||
      b.passenger?.cnic?.toLowerCase().includes(q) ||
      b.trip?.train?.train_name?.toLowerCase().includes(q) ||
      b.seat_number?.toLowerCase().includes(q) ||
      String(b.booking_id).includes(q)
    );
  });

  // ==================== ADMIN DASHBOARD ====================
  return (
    <main className="relative min-h-screen bg-[#0A0A0B] text-white px-5 sm:px-8 py-10">
      {background}

      <div className="relative z-10 max-w-6xl mx-auto space-y-8">
        {/* Header with Clear Brand + Page Name */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <Link
              href="/"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
            >
              RAIL<span className="text-emerald-500">SYNC</span>
            </Link>
            <span className="h-5 w-px bg-zinc-700 self-center" aria-hidden="true" />
            <h1 className="text-lg sm:text-xl font-medium text-zinc-300">
              Admin Panel
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-800 bg-[#111113]/85 backdrop-blur-md text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors"
            >
              <ArrowLeft size={13} />
              Home
            </Link>
            <button
              onClick={fetchData}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-800 bg-[#111113]/85 backdrop-blur-md text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-800 bg-[#111113]/85 backdrop-blur-md text-xs font-medium text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
            >
              <LogOut size={13} />
              Sign out
            </button>
          </div>
        </header>

        {message && (
          <div
            className={`px-4 py-2.5 rounded-lg text-xs border backdrop-blur-md ${
              message.type === "ok"
                ? "bg-zinc-900/85 border-zinc-700 text-zinc-200"
                : "bg-red-950/60 border-red-900/60 text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Hairline Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-zinc-800 rounded-xl bg-[#111113]/85 backdrop-blur-md divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
          <div className="p-5">
            <p className="text-xs text-zinc-400">Confirmed revenue</p>
            <p className="text-2xl font-semibold text-white mt-1 tabular-nums">
              PKR {totalRevenue.toLocaleString()}
            </p>
          </div>
          <div className="p-5 border-l border-zinc-800 lg:border-l-0">
            <p className="text-xs text-zinc-400">Bookings</p>
            <p className="text-2xl font-semibold text-white mt-1 tabular-nums">
              {confirmedBookings.length}
              <span className="text-xs font-normal text-zinc-500 ml-1.5">
                of {bookings.length}
              </span>
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-zinc-400">Scheduled routes</p>
            <p className="text-2xl font-semibold text-white mt-1 tabular-nums">
              {trips.length}
            </p>
          </div>
          <div className="p-5 border-l border-zinc-800 lg:border-l-0">
            <p className="text-xs text-zinc-400">Active trains</p>
            <p className="text-2xl font-semibold text-white mt-1 tabular-nums">
              {trains.length}
            </p>
          </div>
        </div>

        {/* Underline Tabs */}
        <nav className="flex gap-6 border-b border-zinc-800">
          {[
            { id: "bookings", label: "Reservations" },
            { id: "routes", label: "Schedules" },
            { id: "fleet", label: "Trains" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as "bookings" | "routes" | "fleet")
                }
                className={`pb-3 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                  active
                    ? "border-white text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: RESERVATIONS */}
        {activeTab === "bookings" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-400">
                Most recent 50 reservations
              </p>
              <div className="relative w-full sm:w-64">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Filter by name, CNIC, or PNR"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#111113]/85 backdrop-blur-md border border-zinc-800 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>
            </div>

            <div className="border border-zinc-800 rounded-xl bg-[#111113]/85 backdrop-blur-md overflow-x-auto">
              {filteredBookings.length === 0 ? (
                <p className="text-sm text-zinc-500 py-12 text-center">
                  No reservations match your filter.
                </p>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 text-xs">
                      <th className="py-3 px-4 font-medium">PNR</th>
                      <th className="py-3 px-4 font-medium">Passenger</th>
                      <th className="py-3 px-4 font-medium">Service</th>
                      <th className="py-3 px-4 font-medium">Seat</th>
                      <th className="py-3 px-4 font-medium">Date</th>
                      <th className="py-3 px-4 font-medium text-right">Fare</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {filteredBookings.map((b) => (
                      <tr
                        key={b.booking_id}
                        className="hover:bg-zinc-900/60 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono text-xs text-zinc-300 tabular-nums whitespace-nowrap">
                          RS-{String(b.booking_id).padStart(5, "0")}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-white">
                            {b.passenger?.full_name ?? "Passenger"}
                          </p>
                          <p className="text-xs text-zinc-500 tabular-nums">
                            {b.passenger?.cnic}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-zinc-200">
                            {b.trip?.train?.train_name ?? `Service #${b.trip_id}`}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {b.trip?.origin?.city} to {b.trip?.dest?.city}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-zinc-300 tabular-nums whitespace-nowrap">
                          {b.bogie_class}, {b.seat_number}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-zinc-400 tabular-nums whitespace-nowrap">
                          {b.travel_date}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-white text-right tabular-nums whitespace-nowrap">
                          PKR {Number(b.amount).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-zinc-300">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                b.status === "CONFIRMED"
                                  ? "bg-emerald-500"
                                  : "bg-red-500"
                              }`}
                            />
                            {b.status === "CONFIRMED" ? "Confirmed" : "Cancelled"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {b.status === "CONFIRMED" ? (
                            <button
                              onClick={() =>
                                handleUpdateBookingStatus(b.booking_id, "CANCELLED")
                              }
                              className="text-xs text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                handleUpdateBookingStatus(b.booking_id, "CONFIRMED")
                              }
                              className="text-xs text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                            >
                              Restore
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}

        {/* TAB 2: SCHEDULES */}
        {activeTab === "routes" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <form
              onSubmit={handleAddTrip}
              className="bg-[#111113]/85 backdrop-blur-md border border-zinc-800 p-5 rounded-xl space-y-4"
            >
              <h2 className="text-sm font-semibold text-white">Add schedule</h2>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Train</label>
                <select
                  value={tripTrainId}
                  onChange={(e) => setTripTrainId(e.target.value)}
                  className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                >
                  {trains.map((t) => (
                    <option key={t.train_id} value={t.train_id}>
                      {t.train_name} ({t.train_type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">From</label>
                  <select
                    value={originId}
                    onChange={(e) => setOriginId(e.target.value)}
                    className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                  >
                    {stations.map((s) => (
                      <option key={s.station_id} value={s.station_id}>
                        {s.city}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">To</label>
                  <select
                    value={destId}
                    onChange={(e) => setDestId(e.target.value)}
                    className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                  >
                    {stations.map((s) => (
                      <option key={s.station_id} value={s.station_id}>
                        {s.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    Departs
                  </label>
                  <input
                    type="time"
                    value={depTime}
                    onChange={(e) => setDepTime(e.target.value)}
                    required
                    className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    Arrives
                  </label>
                  <input
                    type="time"
                    value={arrTime}
                    onChange={(e) => setArrTime(e.target.value)}
                    required
                    className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Fare (PKR)
                </label>
                <input
                  type="number"
                  min={100}
                  value={fare}
                  onChange={(e) => setFare(e.target.value)}
                  required
                  className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-zinc-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-white hover:bg-zinc-200 text-zinc-950 font-semibold py-2.5 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving…" : "Add route"}
              </button>
            </form>

            <div className="lg:col-span-2 border border-zinc-800 rounded-xl bg-[#111113]/85 backdrop-blur-md overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 text-xs">
                    <th className="py-3 px-4 font-medium">ID</th>
                    <th className="py-3 px-4 font-medium">Train</th>
                    <th className="py-3 px-4 font-medium">Route</th>
                    <th className="py-3 px-4 font-medium">Timing</th>
                    <th className="py-3 px-4 font-medium text-right">Fare</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {trips.map((tr) => (
                    <tr
                      key={tr.trip_id}
                      className="hover:bg-zinc-900/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-xs text-zinc-500 tabular-nums">
                        #{tr.trip_id}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white">
                        {tr.train?.train_name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-300 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {tr.origin?.city}
                          <ArrowRight size={12} className="text-zinc-500" />
                          {tr.dest?.city}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-400 tabular-nums whitespace-nowrap">
                        {formatTime(tr.departure_time)} - {formatTime(tr.arrival_time)}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-white text-right tabular-nums whitespace-nowrap">
                        PKR {Number(tr.fare).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteTrip(tr.trip_id)}
                          className="text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                          aria-label={`Remove route ${tr.trip_id}`}
                        >
                          <Trash2 size={15} className="inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: TRAINS */}
        {activeTab === "fleet" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <form
              onSubmit={handleAddTrain}
              className="bg-[#111113]/85 backdrop-blur-md border border-zinc-800 p-5 rounded-xl space-y-4"
            >
              <h2 className="text-sm font-semibold text-white">Add train</h2>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Service name
                </label>
                <input
                  type="text"
                  required
                  value={trainName}
                  onChange={(e) => setTrainName(e.target.value)}
                  placeholder="Awam Express"
                  className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Class</label>
                <select
                  value={trainType}
                  onChange={(e) => setTrainType(e.target.value)}
                  className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                >
                  <option value="Express">Express</option>
                  <option value="Overnight">Overnight</option>
                  <option value="Mail">Mail</option>
                  <option value="Business">Business</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Total seats
                </label>
                <input
                  type="number"
                  min={50}
                  max={1000}
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(e.target.value)}
                  className="w-full bg-[#0A0A0B]/90 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-zinc-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-white hover:bg-zinc-200 text-zinc-950 font-semibold py-2.5 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving…" : "Add train"}
              </button>
            </form>

            <div className="lg:col-span-2 border border-zinc-800 rounded-xl bg-[#111113]/85 backdrop-blur-md overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 text-xs">
                    <th className="py-3 px-4 font-medium">ID</th>
                    <th className="py-3 px-4 font-medium">Train name</th>
                    <th className="py-3 px-4 font-medium">Class</th>
                    <th className="py-3 px-4 font-medium text-right">Capacity</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {trains.map((t) => (
                    <tr
                      key={t.train_id}
                      className="hover:bg-zinc-900/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-xs text-zinc-500 tabular-nums">
                        #{t.train_id}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white">
                        {t.train_name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-400">
                        {t.train_type}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-300 text-right tabular-nums">
                        {t.total_seats}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteTrain(t.train_id)}
                          className="text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                          aria-label={`Remove ${t.train_name}`}
                        >
                          <Trash2 size={15} className="inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
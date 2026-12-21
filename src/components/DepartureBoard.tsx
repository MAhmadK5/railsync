"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowRight, RefreshCw } from "lucide-react";

const SEATS_PER_TRIP = 36; // 3 coaches x 12 seats

interface TripRow {
  trip_id: number;
  departure_time: string;
  arrival_time: string;
  fare: number;
  train?: { train_name?: string; train_type?: string } | null;
  origin?: { city?: string; station_name?: string } | null;
  dest?: { city?: string; station_name?: string } | null;
}

const getLocalTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatPgTime = (timeStr?: string) => {
  if (!timeStr) return "—";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};

export default function DepartureBoard() {
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [bookedCounts, setBookedCounts] = useState<Record<number, number>>({});
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string>("");

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError(null);

    const todayISO = getLocalTodayISO();

    const [tripsRes, bookingsRes] = await Promise.all([
      supabase
        .from("trip")
        .select(`
          trip_id,
          departure_time,
          arrival_time,
          fare,
          train:train_id ( train_name, train_type ),
          origin:origin_id ( city, station_name ),
          dest:dest_id ( city, station_name )
        `)
        .order("departure_time", { ascending: true }),
      supabase
        .from("booking")
        .select("trip_id")
        .eq("travel_date", todayISO)
        .eq("status", "CONFIRMED"),
    ]);

    if (tripsRes.error) {
      setError(`Unable to load departure board: ${tripsRes.error.message}`);
      setLoading(false);
      return;
    }

    const counts: Record<number, number> = {};
    for (const row of bookingsRes.data || []) {
      counts[row.trip_id] = (counts[row.trip_id] || 0) + 1;
    }

    setTrips((tripsRes.data || []) as unknown as TripRow[]);
    setBookedCounts(counts);
    setUpdatedAt(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const filteredTrips = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return trips;
    return trips.filter(
      (t) =>
        t.train?.train_name?.toLowerCase().includes(q) ||
        t.origin?.city?.toLowerCase().includes(q) ||
        t.dest?.city?.toLowerCase().includes(q)
    );
  }, [trips, filter]);

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <section
      id="departures"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-14 border-t border-zinc-800/80"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
            Today&apos;s departures
          </h2>
          <p className="text-sm text-zinc-400 mt-1 tabular-nums">
            Scheduled services for {todayLabel}
            {updatedAt ? ` · Updated ${updatedAt}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by city or train"
            aria-label="Filter departures by city or train"
            className="flex-1 sm:w-52 h-9 px-3 rounded-lg bg-[#111113] border border-zinc-800 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
          />
          <button
            type="button"
            onClick={loadBoard}
            className="h-9 px-3 rounded-lg border border-zinc-800 bg-[#111113] text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-950/40 border border-red-900/60 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-zinc-800 bg-[#111113] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-500 text-xs">
              <th className="py-3 px-4 font-medium">Departs</th>
              <th className="py-3 px-4 font-medium">Train</th>
              <th className="py-3 px-4 font-medium">Route</th>
              <th className="py-3 px-4 font-medium">Arrives</th>
              <th className="py-3 px-4 font-medium">Seats open</th>
              <th className="py-3 px-4 font-medium text-right">Fare</th>
              <th className="py-3 px-4 font-medium text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {loading && trips.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 px-4 text-center text-sm text-zinc-500">
                  Loading schedule…
                </td>
              </tr>
            ) : filteredTrips.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 px-4 text-center text-sm text-zinc-500">
                  No matching departures scheduled.
                </td>
              </tr>
            ) : (
              filteredTrips.map((trip) => {
                const booked = bookedCounts[trip.trip_id] || 0;
                const open = Math.max(0, SEATS_PER_TRIP - booked);
                const soldOut = open === 0;
                const low = open > 0 && open <= 6;

                return (
                  <tr
                    key={trip.trip_id}
                    className="hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-white tabular-nums whitespace-nowrap">
                      {formatPgTime(trip.departure_time)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-medium text-zinc-100">
                        {trip.train?.train_name || `Service #${trip.trip_id}`}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {trip.train?.train_type || "Express"}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {trip.origin?.city || "Origin"}
                        <ArrowRight size={12} className="text-zinc-500" />
                        {trip.dest?.city || "Destination"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 tabular-nums whitespace-nowrap">
                      {formatPgTime(trip.arrival_time)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-zinc-300">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            soldOut
                              ? "bg-red-500"
                              : low
                              ? "bg-amber-400"
                              : "bg-emerald-500"
                          }`}
                        />
                        {soldOut ? "Sold out" : `${open} of ${SEATS_PER_TRIP}`}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-white tabular-nums whitespace-nowrap">
                      PKR {Number(trip.fare).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {soldOut ? (
                        <span className="text-xs text-zinc-600">Full</span>
                      ) : (
                        <a
                          href="#booking"
                          className="text-xs font-medium text-emerald-500 hover:underline"
                        >
                          Reserve
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
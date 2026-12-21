"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Printer, Search } from "lucide-react";

interface LookedUpBooking {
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
    email?: string;
  } | null;
  trip?: {
    departure_time?: string;
    arrival_time?: string;
    train?: { train_name?: string; train_type?: string } | null;
    origin?: { city?: string; station_name?: string } | null;
    dest?: { city?: string; station_name?: string } | null;
  } | null;
}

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

const formatDisplayDate = (isoDate?: string) => {
  if (!isoDate) return "—";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export default function TicketLookup() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [bookings, setBookings] = useState<LookedUpBooking[]>([]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) return;

    setLoading(true);
    setError(null);
    setSearched(true);
    setBookings([]);

    const selectClause = `
      booking_id,
      trip_id,
      bogie_class,
      seat_number,
      travel_date,
      amount,
      status,
      created_at,
      passenger ( full_name, cnic, phone, email ),
      trip (
        departure_time,
        arrival_time,
        train:train_id ( train_name, train_type ),
        origin:origin_id ( city, station_name ),
        dest:dest_id ( city, station_name )
      )
    `;

    // Detect PNR (e.g. "RS-00001" or "12")
    const isPnr = /^(rs-?)?\d{1,6}$/i.test(raw);

    if (isPnr) {
      const bookingId = Number(raw.replace(/^rs-?/i, ""));
      const { data, error: dbErr } = await supabase
        .from("booking")
        .select(selectClause)
        .eq("booking_id", bookingId)
        .order("booking_id", { ascending: false });

      if (dbErr) {
        setError(`Could not retrieve ticket: ${dbErr.message}`);
      } else {
        setBookings((data || []) as unknown as LookedUpBooking[]);
      }
      setLoading(false);
      return;
    }

    // Otherwise treat input as CNIC (match with or without dashes)
    const digits = raw.replace(/\D/g, "");
    const formattedCnic =
      digits.length === 13
        ? `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`
        : raw;
    const cnicCandidates = Array.from(
      new Set([raw, formattedCnic, digits].filter(Boolean))
    );

    const { data: passengerRows, error: paxErr } = await supabase
      .from("passenger")
      .select("passenger_id")
      .in("cnic", cnicCandidates);

    if (paxErr) {
      setError(`Lookup failed: ${paxErr.message}`);
      setLoading(false);
      return;
    }

    const passengerIds = (passengerRows || []).map((p) => p.passenger_id);
    if (passengerIds.length === 0) {
      setBookings([]);
      setLoading(false);
      return;
    }

    const { data, error: dbErr } = await supabase
      .from("booking")
      .select(selectClause)
      .in("passenger_id", passengerIds)
      .order("booking_id", { ascending: false });

    if (dbErr) {
      setError(`Could not retrieve bookings: ${dbErr.message}`);
    } else {
      setBookings((data || []) as unknown as LookedUpBooking[]);
    }

    setLoading(false);
  };

  const handlePrint = (b: LookedUpBooking) => {
    const printWindow = window.open("", "_blank", "width=860,height=620");
    if (!printWindow) return;

    const pnr = `RS-${String(b.booking_id).padStart(5, "0")}`;
    const origin = escapeHtml(b.trip?.origin?.city || "Origin");
    const dest = escapeHtml(b.trip?.dest?.city || "Destination");
    const trainName = escapeHtml(b.trip?.train?.train_name || `Service #${b.trip_id}`);
    const trainType = escapeHtml(b.trip?.train?.train_type || "");
    const passengerName = escapeHtml(b.passenger?.full_name || "Passenger");
    const cnic = escapeHtml(b.passenger?.cnic || "—");
    const phone = escapeHtml(b.passenger?.phone || "—");
    const bogie = escapeHtml(b.bogie_class);
    const seat = escapeHtml(b.seat_number);
    const depTime = escapeHtml(formatPgTime(b.trip?.departure_time));
    const arrTime = escapeHtml(formatPgTime(b.trip?.arrival_time));
    const dateStr = escapeHtml(formatDisplayDate(b.travel_date));
    const issued = escapeHtml(new Date(b.created_at).toLocaleString());
    const statusText = b.status === "CONFIRMED" ? "Confirmed" : "Cancelled";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>RailSync Boarding Pass - ${pnr}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: Inter, -apple-system, 'Segoe UI', Arial, sans-serif; }
            body { background: #f4f4f5; color: #18181b; padding: 40px; display: flex; justify-content: center; }
            .pass { width: 740px; background: #ffffff; border: 1px solid #d4d4d8; border-radius: 10px; overflow: hidden; }
            .strip { background: #14532d; color: #fff; padding: 18px 28px; display: flex; justify-content: space-between; align-items: center; }
            .brand { font-size: 16px; font-weight: 700; letter-spacing: 0.08em; }
            .pnr { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 13px; background: rgba(255,255,255,0.14); padding: 5px 10px; border-radius: 4px; }
            .content { padding: 28px; }
            .route { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 24px; border-bottom: 1px dashed #d4d4d8; }
            .city { font-size: 26px; font-weight: 700; color: #09090b; letter-spacing: -0.02em; }
            .meta { font-size: 13px; color: #52525b; margin-top: 4px; font-variant-numeric: tabular-nums; }
            .line-mid { flex: 1; padding: 10px 28px 0; text-align: center; }
            .train-label { font-size: 12px; font-weight: 600; color: #18181b; margin-bottom: 8px; }
            .track { height: 1px; background: #a1a1aa; position: relative; }
            .track::after { content: ""; position: absolute; right: 0; top: -3px; width: 7px; height: 7px; border-radius: 50%; background: #14532d; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 24px 0; border-bottom: 1px dashed #d4d4d8; }
            .label { font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 0.05em; }
            .val { font-size: 14px; font-weight: 600; color: #09090b; margin-top: 4px; font-variant-numeric: tabular-nums; }
            .footer { display: flex; justify-content: space-between; align-items: center; padding-top: 22px; }
            .fare { font-size: 24px; font-weight: 700; color: #09090b; font-variant-numeric: tabular-nums; }
            .note { font-size: 12px; color: #52525b; margin-top: 2px; }
            .barcode { width: 180px; height: 42px; background: repeating-linear-gradient(90deg, #18181b 0px, #18181b 2px, transparent 2px, transparent 4px, #18181b 4px, #18181b 5px, transparent 5px, transparent 8px, #18181b 8px, #18181b 11px, transparent 11px, transparent 13px); }
            @media print { body { background: #fff; padding: 0; } .pass { border-color: #a1a1aa; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="pass">
            <div class="strip">
              <div class="brand">RAILSYNC PAKISTAN</div>
              <div class="pnr">PNR ${pnr}</div>
            </div>
            <div class="content">
              <div class="route">
                <div>
                  <div class="city">${origin}</div>
                  <div class="meta">${depTime} &middot; ${dateStr}</div>
                </div>
                <div class="line-mid">
                  <div class="train-label">${trainName}${trainType ? ` (${trainType})` : ""}</div>
                  <div class="track"></div>
                </div>
                <div style="text-align:right">
                  <div class="city">${dest}</div>
                  <div class="meta">${arrTime}</div>
                </div>
              </div>
              <div class="grid">
                <div><div class="label">Passenger</div><div class="val">${passengerName}</div></div>
                <div><div class="label">CNIC</div><div class="val">${cnic}</div></div>
                <div><div class="label">Phone</div><div class="val">${phone}</div></div>
                <div><div class="label">Coach</div><div class="val">${bogie}</div></div>
                <div><div class="label">Seat</div><div class="val" style="color:#14532d">${seat}</div></div>
                <div><div class="label">Status</div><div class="val">${statusText}</div></div>
              </div>
              <div class="footer">
                <div>
                  <div class="label">Amount due at station</div>
                  <div class="fare">PKR ${Number(b.amount).toLocaleString()}</div>
                  <div class="note">Issued ${issued}</div>
                </div>
                <div class="barcode"></div>
              </div>
            </div>
          </div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <section id="lookup" className="max-w-4xl mx-auto px-5 sm:px-6 py-14 border-t border-zinc-800/80">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
          Check reservation status
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Enter your PNR (for example, RS-00001) or 13-digit CNIC to view or reprint your boarding pass.
        </p>
      </div>

      <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="RS-00001 or 61101-1234567-1"
            aria-label="PNR or CNIC"
            className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#111113] border border-zinc-800 text-sm text-white tabular-nums placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="h-11 px-5 rounded-lg bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          {loading ? "Looking up…" : "Find ticket"}
        </button>
      </form>

      {error && (
        <div className="mt-4 px-4 py-3 rounded-lg bg-red-950/40 border border-red-900/60 text-xs text-red-300">
          {error}
        </div>
      )}

      {searched && !loading && !error && bookings.length === 0 && (
        <div className="mt-4 px-4 py-4 rounded-lg bg-[#111113] border border-zinc-800 text-sm text-zinc-400">
          No reservation found for <span className="text-zinc-200 font-mono">{query.trim()}</span>. Check the PNR or CNIC formatting and try again.
        </div>
      )}

      {bookings.length > 0 && (
        <div className="mt-5 divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-[#111113]">
          {bookings.map((b) => {
            const pnr = `RS-${String(b.booking_id).padStart(5, "0")}`;
            const isConfirmed = b.status === "CONFIRMED";

            return (
              <div
                key={b.booking_id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {pnr}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-300">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isConfirmed ? "bg-emerald-500" : "bg-red-500"
                        }`}
                      />
                      {isConfirmed ? "Confirmed" : "Cancelled"}
                    </span>
                    <span className="text-zinc-500 tabular-nums">
                      {formatDisplayDate(b.travel_date)}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-white">
                    {b.trip?.train?.train_name || `Service #${b.trip_id}`}
                    <span className="text-zinc-500 font-normal">
                      {" "}— {b.trip?.origin?.city || "Origin"} to {b.trip?.dest?.city || "Destination"}
                    </span>
                  </p>

                  <p className="text-xs text-zinc-400 tabular-nums">
                    {b.passenger?.full_name || "Passenger"} &middot; {b.bogie_class}, Seat {b.seat_number} &middot; Departs{" "}
                    {formatPgTime(b.trip?.departure_time)}
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                  <p className="text-sm font-semibold text-white tabular-nums">
                    PKR {Number(b.amount).toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => handlePrint(b)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-700 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <Printer size={13} />
                    Print pass
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
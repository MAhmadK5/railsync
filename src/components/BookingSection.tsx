"use client";

import React, { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Printer,
  Search,
  X,
} from "lucide-react";
import { PAKISTAN_STATIONS } from "@/data/pakistanStations";

interface TrainResult {
  id: string;
  train_name: string;
  train_type: string;
  departure_city: string;
  arrival_city: string;
  departure_time: string;
  arrival_time: string;
  fare: number;
}

interface SeatItem {
  seat_no: string;
  bogie: string;
  class_type: string;
  booked: boolean;
}

interface ConfirmedTicket {
  booking_id: string;
  train_name: string;
  train_type: string;
  departure_city: string;
  arrival_city: string;
  departure_time: string;
  arrival_time: string;
  travel_date: string;
  seat_no: string;
  bogie: string;
  passenger_name: string;
  cnic: string;
  phone: string;
  email: string;
  fare: number;
  payment_method: string;
  booked_at: string;
}

interface SupabaseTripRow {
  trip_id: number;
  departure_time: string;
  arrival_time: string;
  fare: number;
  train?: { train_name?: string; train_type?: string } | null;
  origin?: { station_name?: string; city?: string } | null;
  dest?: { station_name?: string; city?: string } | null;
}

const BOGIES = [
  { id: "B1", label: "Coach 1", dbLabel: "Bogie 1", class_type: "AC Business", prefix: "A" },
  { id: "B2", label: "Coach 2", dbLabel: "Bogie 2", class_type: "AC Standard", prefix: "B" },
  { id: "B3", label: "Coach 3", dbLabel: "Bogie 3", class_type: "Economy", prefix: "E" },
];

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

export default function BookingSection() {
  const [departureCity, setDepartureCity] = useState("");
  const [arrivalCity, setArrivalCity] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  // Search Results
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<TrainResult[]>([]);

  // Modal Flow
  const [modalStep, setModalStep] = useState<"seat" | "details" | "receipt" | null>(null);
  const [selectedTrain, setSelectedTrain] = useState<TrainResult | null>(null);
  const [activeBogieId, setActiveBogieId] = useState("B1");
  const [selectedSeat, setSelectedSeat] = useState<SeatItem | null>(null);
  const [bookedSeatKeys, setBookedSeatKeys] = useState<string[]>([]);
  const [loadingSeats, setLoadingSeats] = useState(false);

  // Passenger Details
  const [fullName, setFullName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Pay at station counter");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<ConfirmedTicket | null>(null);

  const dateInputRef = useRef<HTMLInputElement>(null);

  const getTravelDateISO = () =>
    day && month && year
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : new Date().toISOString().split("T")[0];

  const getTravelDateDisplay = () =>
    day && month && year
      ? `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`
      : new Date().toLocaleDateString("en-GB");

  const handleSwapCities = () => {
    setDepartureCity(arrivalCity);
    setArrivalCity(departureCity);
  };

  const handleCalendarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!value) return;
    const [y, m, d] = value.split("-");
    setYear(y);
    setMonth(m);
    setDay(d);
  };

  const openCalendar = () => {
    if (dateInputRef.current?.showPicker) {
      dateInputRef.current.showPicker();
    } else {
      dateInputRef.current?.click();
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setSearchError(null);
    setSelectedTrain(null);

    const depQuery = departureCity.trim().toLowerCase();
    const arrQuery = arrivalCity.trim().toLowerCase();

    const { data, error } = await supabase
      .from("trip")
      .select(`
        trip_id,
        departure_time,
        arrival_time,
        fare,
        train:train_id (train_name, train_type),
        origin:origin_id (station_name, city),
        dest:dest_id (station_name, city)
      `)
      .order("departure_time", { ascending: true });

    if (error) {
      setSearchError(`Unable to load schedules: ${error.message}`);
      setResults([]);
      setSearching(false);
      return;
    }

    const mapped: TrainResult[] = ((data || []) as unknown as SupabaseTripRow[])
      .filter((t) => {
        const matchFrom =
          !depQuery || t.origin?.city?.toLowerCase().includes(depQuery);
        const matchTo =
          !arrQuery || t.dest?.city?.toLowerCase().includes(arrQuery);
        return matchFrom && matchTo;
      })
      .map((t) => ({
        id: String(t.trip_id),
        train_name: t.train?.train_name || "Express Train",
        train_type: t.train?.train_type || "Express",
        departure_city: t.origin?.city || "Origin",
        arrival_city: t.dest?.city || "Destination",
        departure_time: formatPgTime(t.departure_time),
        arrival_time: formatPgTime(t.arrival_time),
        fare: Number(t.fare),
      }));

    if (mapped.length === 0) {
      setSearchError("No direct trains match that route. Leave cities blank to view all departures.");
    }

    setResults(mapped);
    setSearching(false);
    setShowResults(true);
  };

  const openSeatModal = async (train: TrainResult) => {
    setSelectedTrain(train);
    setSelectedSeat(null);
    setActiveBogieId("B1");
    setBookingError(null);
    setModalStep("seat");
    setLoadingSeats(true);

    const travelDateISO = getTravelDateISO();
    const { data } = await supabase
      .from("booking")
      .select("bogie_class, seat_number, status")
      .eq("trip_id", Number(train.id))
      .eq("travel_date", travelDateISO)
      .eq("status", "CONFIRMED");

    if (data) {
      setBookedSeatKeys(data.map((b) => `${b.bogie_class}|${b.seat_number}`));
    } else {
      setBookedSeatKeys([]);
    }
    setLoadingSeats(false);
  };

  const closeModal = () => {
    setModalStep(null);
    setBookingError(null);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrain || !selectedSeat) return;

    setBookingLoading(true);
    setBookingError(null);

    const travelDateISO = getTravelDateISO();
    const travelDateDisplay = getTravelDateDisplay();

    const { data, error } = await supabase.rpc("book_ticket_atomic", {
      p_trip_id: Number(selectedTrain.id),
      p_full_name: fullName.trim(),
      p_cnic: cnic.trim(),
      p_phone: phone.trim(),
      p_email: email.trim(),
      p_bogie_class: selectedSeat.bogie,
      p_seat_number: selectedSeat.seat_no,
      p_travel_date: travelDateISO,
      p_amount: selectedTrain.fare,
    });

    if (error) {
      setBookingError(
        error.code === "23505" || error.message.toLowerCase().includes("duplicate")
          ? `Seat ${selectedSeat.seat_no} is no longer available for ${travelDateDisplay}. Choose another seat.`
          : `Could not complete reservation: ${error.message}`
      );
      setBookingLoading(false);
      return;
    }

    const generatedId = data?.booking_id
      ? `RS-${String(data.booking_id).padStart(5, "0")}`
      : `RS-${Math.floor(100000 + Math.random() * 900000)}`;

    setBookedSeatKeys((prev) => [
      ...prev,
      `${selectedSeat.bogie}|${selectedSeat.seat_no}`,
    ]);

    setTicket({
      booking_id: generatedId,
      train_name: selectedTrain.train_name,
      train_type: selectedTrain.train_type,
      departure_city: selectedTrain.departure_city,
      arrival_city: selectedTrain.arrival_city,
      departure_time: selectedTrain.departure_time,
      arrival_time: selectedTrain.arrival_time,
      travel_date: travelDateDisplay,
      seat_no: selectedSeat.seat_no,
      bogie: selectedSeat.bogie,
      passenger_name: fullName.trim(),
      cnic: cnic.trim(),
      phone: phone.trim(),
      email: email.trim(),
      fare: selectedTrain.fare,
      payment_method: paymentMethod,
      booked_at: new Date().toLocaleString(),
    });

    setBookingLoading(false);
    setModalStep("receipt");
  };

  // Paper-style boarding pass optimized for clean print/PDF export
  const handlePrintTicket = () => {
    if (!ticket) return;
    const printWindow = window.open("", "_blank", "width=860,height=620");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>RailSync Boarding Pass - ${ticket.booking_id}</title>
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
              <div class="pnr">PNR ${ticket.booking_id}</div>
            </div>
            <div class="content">
              <div class="route">
                <div>
                  <div class="city">${ticket.departure_city}</div>
                  <div class="meta">${ticket.departure_time} &middot; ${ticket.travel_date}</div>
                </div>
                <div class="line-mid">
                  <div class="train-label">${ticket.train_name} (${ticket.train_type})</div>
                  <div class="track"></div>
                </div>
                <div style="text-align:right">
                  <div class="city">${ticket.arrival_city}</div>
                  <div class="meta">${ticket.arrival_time}</div>
                </div>
              </div>
              <div class="grid">
                <div><div class="label">Passenger</div><div class="val">${ticket.passenger_name}</div></div>
                <div><div class="label">CNIC</div><div class="val">${ticket.cnic}</div></div>
                <div><div class="label">Phone</div><div class="val">${ticket.phone}</div></div>
                <div><div class="label">Coach</div><div class="val">${ticket.bogie}</div></div>
                <div><div class="label">Seat</div><div class="val" style="color:#14532d">${ticket.seat_no}</div></div>
                <div><div class="label">Issued</div><div class="val">${ticket.booked_at}</div></div>
              </div>
              <div class="footer">
                <div>
                  <div class="label">Amount due at station</div>
                  <div class="fare">PKR ${ticket.fare.toLocaleString()}</div>
                  <div class="note">Present at booking counter 30 min prior to departure</div>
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

  const activeBogie = BOGIES.find((b) => b.id === activeBogieId) || BOGIES[0];
  const currentBogieSeats: SeatItem[] = Array.from({ length: 12 }, (_, idx) => {
    const seat_no = `${activeBogie.prefix}${idx + 1}`;
    return {
      seat_no,
      bogie: activeBogie.dbLabel,
      class_type: activeBogie.class_type,
      booked: bookedSeatKeys.includes(`${activeBogie.dbLabel}|${seat_no}`),
    };
  });

  // Group into 3 rows of 4 seats (2 left | aisle | 2 right)
  const seatRows = [
    currentBogieSeats.slice(0, 4),
    currentBogieSeats.slice(4, 8),
    currentBogieSeats.slice(8, 12),
  ];

  const renderSeatButton = (seat: SeatItem) => {
    const isSelected = selectedSeat?.seat_no === seat.seat_no;
    return (
      <button
        key={seat.seat_no}
        type="button"
        disabled={seat.booked}
        onClick={() => setSelectedSeat(seat)}
        className={`h-11 w-14 rounded-md border text-xs font-semibold tabular-nums transition-colors ${
          seat.booked
            ? "bg-zinc-900 border-zinc-800/80 text-zinc-600 line-through cursor-not-allowed"
            : isSelected
            ? "bg-white border-white text-zinc-950 cursor-pointer"
            : "bg-zinc-900/60 border-zinc-700 text-zinc-200 hover:border-zinc-400 hover:bg-zinc-800 cursor-pointer"
        }`}
      >
        {seat.seat_no}
      </button>
    );
  };

  return (
    <main id="booking" className="max-w-4xl mx-auto px-5 sm:px-6 py-16">
      <datalist id="pakistan-cities">
        {PAKISTAN_STATIONS.map((item) => (
          <option
            key={`${item.city}-${item.station}`}
            value={item.city}
            label={`${item.station} (${item.province})`}
          />
        ))}
      </datalist>

      {/* Section Title */}
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Book a journey
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Check live seat availability across Pakistan Railways corridors and reserve your berth.
        </p>
      </div>

      {/* Horizontal Transit Booking Bar */}
      <form
        onSubmit={handleSearch}
        className="rounded-xl bg-[#111113] border border-zinc-800 p-3 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-2 items-center">
          <div className="bg-[#0A0A0B] border border-zinc-800 rounded-lg px-3.5 py-2.5 focus-within:border-zinc-500 transition-colors">
            <label className="block text-[11px] text-zinc-500 font-medium mb-0.5">
              From
            </label>
            <input
              type="text"
              list="pakistan-cities"
              value={departureCity}
              onChange={(e) => setDepartureCity(e.target.value)}
              placeholder="Any departure city"
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleSwapCities}
            aria-label="Swap departure and arrival cities"
            className="hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-[#0A0A0B] text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <ArrowLeftRight size={14} />
          </button>

          <div className="bg-[#0A0A0B] border border-zinc-800 rounded-lg px-3.5 py-2.5 focus-within:border-zinc-500 transition-colors">
            <label className="block text-[11px] text-zinc-500 font-medium mb-0.5">
              To
            </label>
            <input
              type="text"
              list="pakistan-cities"
              value={arrivalCity}
              onChange={(e) => setArrivalCity(e.target.value)}
              placeholder="Any destination city"
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          {/* Date Bar */}
          <div className="flex-1 bg-[#0A0A0B] border border-zinc-800 rounded-lg px-3.5 py-2 flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] text-zinc-500 font-medium mb-0.5">
                Travel date
              </span>
              <div className="flex items-center gap-1.5 text-sm tabular-nums">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={day}
                  onChange={(e) => setDay(e.target.value.replace(/\D/g, ""))}
                  placeholder="DD"
                  className="w-7 bg-transparent text-white placeholder:text-zinc-600 focus:outline-none text-center"
                />
                <span className="text-zinc-600">/</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={month}
                  onChange={(e) => setMonth(e.target.value.replace(/\D/g, ""))}
                  placeholder="MM"
                  className="w-7 bg-transparent text-white placeholder:text-zinc-600 focus:outline-none text-center"
                />
                <span className="text-zinc-600">/</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={year}
                  onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
                  placeholder="YYYY"
                  className="w-11 bg-transparent text-white placeholder:text-zinc-600 focus:outline-none text-center"
                />
              </div>
            </div>

            <div>
              <input
                ref={dateInputRef}
                type="date"
                onChange={handleCalendarChange}
                className="sr-only"
                tabIndex={-1}
              />
              <button
                type="button"
                onClick={openCalendar}
                aria-label="Open calendar"
                className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Calendar size={16} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={searching}
            className="sm:w-44 h-[58px] px-5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Search size={15} />
            {searching ? "Searching…" : "Find trains"}
          </button>
        </div>
      </form>

      {searchError && (
        <div className="mt-4 px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300">
          {searchError}
        </div>
      )}

      {/* Clean Timetable Results */}
      {results.length > 0 && (
        <section className="mt-8">
          <button
            type="button"
            onClick={() => setShowResults(!showResults)}
            className="w-full flex items-center justify-between pb-3 border-b border-zinc-800 text-sm text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            <span className="font-medium">
              Available departures{" "}
              <span className="text-zinc-500 font-normal tabular-nums ml-1">
                ({results.length}) for {getTravelDateDisplay()}
              </span>
            </span>
            {showResults ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showResults && (
            <div className="divide-y divide-zinc-800/80 border-b border-zinc-800/80">
              {results.map((train) => (
                <div
                  key={train.id}
                  onClick={() => openSeatModal(train)}
                  className="group py-5 px-2 sm:px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-900/40 transition-colors cursor-pointer"
                >
                  {/* Train info */}
                  <div className="sm:w-56 shrink-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {train.train_name}
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                      {train.train_type}, Service #{train.id}
                    </p>
                  </div>

                  {/* Schedule */}
                  <div className="flex-1 flex items-center gap-4 max-w-sm">
                    <div className="tabular-nums">
                      <p className="text-base font-semibold text-white">
                        {train.departure_time}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {train.departure_city}
                      </p>
                    </div>
                    <div className="flex-1 flex items-center gap-1.5 min-w-[48px]">
                      <span className="flex-1 h-px bg-zinc-700" />
                      <ArrowRight size={13} className="text-zinc-500 shrink-0" />
                    </div>
                    <div className="tabular-nums text-right">
                      <p className="text-base font-semibold text-white">
                        {train.arrival_time}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {train.arrival_city}
                      </p>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 sm:w-32">
                    <p className="text-base font-semibold text-white tabular-nums">
                      PKR {train.fare.toLocaleString()}
                    </p>
                    <span className="text-xs font-medium text-emerald-500 group-hover:underline">
                      Choose seat
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MODAL */}
      {modalStep && selectedTrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl bg-[#111113] border border-zinc-800 shadow-2xl p-6 sm:p-7">
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close"
              className="absolute top-5 right-5 p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Step Progress Line */}
            {modalStep !== "receipt" && (
              <div className="flex items-center gap-3 text-xs mb-5">
                <span className={modalStep === "seat" ? "text-white font-medium" : "text-zinc-500"}>
                  1. Seat
                </span>
                <span className="w-6 h-px bg-zinc-700" />
                <span className={modalStep === "details" ? "text-white font-medium" : "text-zinc-500"}>
                  2. Passenger details
                </span>
              </div>
            )}

            {/* STEP 1: REALISTIC 2+2 COACH SEAT MAP */}
            {modalStep === "seat" && (
              <div>
                <h3 className="text-xl font-semibold text-white">
                  {selectedTrain.train_name}
                </h3>
                <p className="text-sm text-zinc-400 mt-0.5 mb-6 tabular-nums">
                  {selectedTrain.departure_city} to {selectedTrain.arrival_city}, departing{" "}
                  {selectedTrain.departure_time} on {getTravelDateDisplay()}
                </p>

                {/* Coach Underline Tabs */}
                <div className="flex gap-5 border-b border-zinc-800 mb-6">
                  {BOGIES.map((b) => {
                    const active = b.id === activeBogieId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setActiveBogieId(b.id);
                          setSelectedSeat(null);
                        }}
                        className={`pb-2.5 text-left border-b-2 -mb-px transition-colors cursor-pointer ${
                          active
                            ? "border-white text-white"
                            : "border-transparent text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        <div className="text-sm font-medium">{b.label}</div>
                        <div className="text-[11px] text-zinc-500">{b.class_type}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Carriage Frame (2 | aisle | 2) */}
                <div className="rounded-lg bg-[#0A0A0B] border border-zinc-800 p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-5">
                    <span>
                      {loadingSeats ? "Updating seat availability…" : "Front of coach"}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm border border-zinc-600 bg-zinc-900" />
                        Open
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-white" />
                        Selected
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-zinc-800" />
                        Taken
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    {seatRows.map((row, rIdx) => (
                      <div key={rIdx} className="flex items-center gap-2.5">
                        {renderSeatButton(row[0])}
                        {renderSeatButton(row[1])}
                        <div className="w-8 text-center text-[10px] text-zinc-600 select-none">
                          {rIdx === 1 ? "aisle" : ""}
                        </div>
                        {renderSeatButton(row[2])}
                        {renderSeatButton(row[3])}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <div className="text-sm text-zinc-400">
                    {selectedSeat ? (
                      <>
                        Selected:{" "}
                        <span className="text-white font-medium tabular-nums">
                          {selectedSeat.bogie}, Seat {selectedSeat.seat_no}
                        </span>
                      </>
                    ) : (
                      "Select an open seat to continue"
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!selectedSeat}
                    onClick={() => setModalStep("details")}
                    className="px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: PASSENGER DETAILS */}
            {modalStep === "details" && selectedSeat && (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="mb-5">
                  <h3 className="text-xl font-semibold text-white">
                    Passenger details
                  </h3>
                  <p className="text-sm text-zinc-400 mt-0.5 tabular-nums">
                    {selectedTrain.train_name}, {selectedSeat.bogie}, Seat{" "}
                    {selectedSeat.seat_no}
                  </p>
                </div>

                {bookingError && (
                  <div className="p-3 rounded-lg bg-red-950/40 border border-red-900/60 text-xs text-red-300">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    Full name (as on CNIC)
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Muhammad Ahmad Khalid"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0B] border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    CNIC number
                  </label>
                  <input
                    required
                    type="text"
                    value={cnic}
                    onChange={(e) => setCnic(e.target.value)}
                    placeholder="61101-1234567-1"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0B] border border-zinc-800 text-sm text-white tabular-nums placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Phone
                    </label>
                    <input
                      required
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0B] border border-zinc-800 text-sm text-white tabular-nums placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Email
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0B] border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <span className="block text-xs text-zinc-400 mb-2">Payment</span>
                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0A0A0B] border border-zinc-700 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "Pay at station counter"}
                      onChange={() => setPaymentMethod("Pay at station counter")}
                      className="mt-1 accent-emerald-600"
                    />
                    <div>
                      <div className="text-sm font-medium text-white">
                        Pay at station counter
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                        Present your PNR at the counter at least 30 minutes before departure to pay PKR{" "}
                        {selectedTrain.fare.toLocaleString()}.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="pt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setModalStep("seat")}
                    className="px-4 py-2.5 rounded-lg border border-zinc-800 text-sm text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex-1 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm tabular-nums transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {bookingLoading
                      ? "Confirming…"
                      : `Reserve seat for PKR ${selectedTrain.fare.toLocaleString()}`}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: PAPER-STYLE BOARDING PASS RECEIPT */}
            {modalStep === "receipt" && ticket && (
              <div>
                <div className="flex items-center gap-2 text-emerald-500 text-xs font-medium mb-1">
                  <Check size={15} />
                  Reservation confirmed
                </div>
                <h3 className="text-xl font-semibold text-white mb-5">
                  Boarding pass
                </h3>

                {/* High-contrast physical paper ticket */}
                <div className="rounded-lg overflow-hidden bg-white text-zinc-900 border border-zinc-300">
                  <div className="bg-[#14532d] text-white px-5 py-3 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.1em]">
                      RAILSYNC PAKISTAN
                    </span>
                    <span className="font-mono text-xs bg-white/15 px-2.5 py-0.5 rounded tabular-nums">
                      PNR {ticket.booking_id}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-dashed border-zinc-300">
                      <div>
                        <p className="text-xl font-bold text-zinc-950 tracking-tight">
                          {ticket.departure_city}
                        </p>
                        <p className="text-xs text-zinc-600 mt-0.5 tabular-nums">
                          {ticket.departure_time}, {ticket.travel_date}
                        </p>
                      </div>
                      <div className="text-center pt-1.5 text-[11px] font-medium text-zinc-600 shrink-0">
                        {ticket.train_name}
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-zinc-950 tracking-tight">
                          {ticket.arrival_city}
                        </p>
                        <p className="text-xs text-zinc-600 mt-0.5 tabular-nums">
                          {ticket.arrival_time}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-3 py-4 border-b border-dashed border-zinc-300 text-xs">
                      <div>
                        <p className="text-zinc-500">Passenger</p>
                        <p className="text-zinc-950 font-semibold mt-0.5">
                          {ticket.passenger_name}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">CNIC</p>
                        <p className="text-zinc-950 font-semibold mt-0.5 tabular-nums">
                          {ticket.cnic}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Phone</p>
                        <p className="text-zinc-950 font-semibold mt-0.5 tabular-nums">
                          {ticket.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Coach</p>
                        <p className="text-zinc-950 font-semibold mt-0.5">
                          {ticket.bogie}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Seat</p>
                        <p className="text-[#14532d] font-bold mt-0.5 tabular-nums">
                          {ticket.seat_no}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Payment</p>
                        <p className="text-zinc-950 font-semibold mt-0.5">
                          At station
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <div>
                        <p className="text-[11px] text-zinc-500">Amount due</p>
                        <p className="text-xl font-bold text-zinc-950 tabular-nums">
                          PKR {ticket.fare.toLocaleString()}
                        </p>
                      </div>
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        {ticket.booked_at}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrintTicket}
                    className="flex-1 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Printer size={15} />
                    Print or save PDF
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-5 py-2.5 rounded-lg border border-zinc-800 text-sm text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
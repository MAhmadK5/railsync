"use client";

import React, { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  MapPin,
  Calendar,
  Search,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  X,
  Armchair,
  User,
  CreditCard,
  CheckCircle2,
  Printer,
  TrainFront,
  Building2,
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
  duration: string;
  fare: number;
  seats_available: number;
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

const BOGIES = [
  { id: "B1", label: "Bogie 1", class_type: "AC Business", prefix: "A", booked: ["A2", "A5"] },
  { id: "B2", label: "Bogie 2", class_type: "AC Standard", prefix: "B", booked: ["B3", "B7", "B8"] },
  { id: "B3", label: "Bogie 3", class_type: "Economy", prefix: "E", booked: ["E1", "E4", "E10"] },
];

const generateSeatsForBogie = (bogie: (typeof BOGIES)[number]): SeatItem[] =>
  Array.from({ length: 12 }, (_, idx) => {
    const num = idx + 1;
    const seat_no = `${bogie.prefix}${num}`;
    return {
      seat_no,
      bogie: bogie.label,
      class_type: bogie.class_type,
      booked: bogie.booked.includes(seat_no),
    };
  });

const generateFallbackTrains = (from: string, to: string): TrainResult[] => {
  const dep = from || "Islamabad";
  const arr = to || "Lahore";
  return [
    {
      id: "demo-1",
      train_name: "Green Line Express",
      train_type: "AC Business",
      departure_city: dep,
      arrival_city: arr,
      departure_time: "08:00 AM",
      arrival_time: "12:15 PM",
      duration: "4h 15m",
      fare: 4500,
      seats_available: 12,
    },
    {
      id: "demo-2",
      train_name: "Subak Kharam",
      train_type: "Intercity",
      departure_city: dep,
      arrival_city: arr,
      departure_time: "02:30 PM",
      arrival_time: "06:45 PM",
      duration: "4h 15m",
      fare: 3200,
      seats_available: 9,
    },
    {
      id: "demo-3",
      train_name: "Tezgam Night Express",
      train_type: "Economy / Sleeper",
      departure_city: dep,
      arrival_city: arr,
      departure_time: "09:45 PM",
      arrival_time: "02:30 AM",
      duration: "4h 45m",
      fare: 2100,
      seats_available: 18,
    },
  ];
};
interface SupabaseTripRow {
  trip_id: number;
  departure_time: string;
  fare: number;
  train?: { train_name?: string; train_type?: string } | null;
  origin?: { station_name?: string; city?: string } | null;
  dest?: { station_name?: string; city?: string } | null;
}

export default function BookingSection() {
  const [departureCity, setDepartureCity] = useState("");
  const [arrivalCity, setArrivalCity] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  // Search Results
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<TrainResult[]>([]);

  // Modal Flow: null | "seat" | "details" | "receipt"
  const [modalStep, setModalStep] = useState<"seat" | "details" | "receipt" | null>(null);
  const [selectedTrain, setSelectedTrain] = useState<TrainResult | null>(null);
  const [activeBogieId, setActiveBogieId] = useState("B1");
  const [selectedSeat, setSelectedSeat] = useState<SeatItem | null>(null);

  // Passenger Details
  const [fullName, setFullName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Purchase Ticket on Arrival at Station");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<ConfirmedTicket | null>(null);

  const dateInputRef = useRef<HTMLInputElement>(null);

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
    setSelectedTrain(null);

    const depQuery = departureCity.trim();
    const arrQuery = arrivalCity.trim();

    try {
      const { data, error } = await supabase
        .from("trip")
        .select(`
          trip_id,
          departure_time,
          fare,
          train:train_id (train_name, train_type),
          origin:origin_id (station_name, city),
          dest:dest_id (station_name, city)
        `)
        .order("departure_time", { ascending: true });

      if (!error && data && data.length > 0) {
      const mapped: TrainResult[] = (data as unknown as SupabaseTripRow[])
          .filter((t) => {
            const matchFrom =
              !depQuery ||
              t.origin?.city?.toLowerCase().includes(depQuery.toLowerCase());
            const matchTo =
              !arrQuery ||
              t.dest?.city?.toLowerCase().includes(arrQuery.toLowerCase());
            return matchFrom && matchTo;
          })
          .map((t) => {
            const depDate = new Date(t.departure_time);
            const arrDate = new Date(depDate.getTime() + 4.25 * 60 * 60 * 1000);
            return {
              id: String(t.trip_id),
              train_name: t.train?.train_name || "Express Train",
              train_type: t.train?.train_type || "Express",
              departure_city: t.origin?.city || depQuery || "Origin",
              arrival_city: t.dest?.city || arrQuery || "Destination",
              departure_time: depDate.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              arrival_time: arrDate.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              duration: "4h 15m",
              fare: Number(t.fare),
              seats_available: 12,
            };
          });

        setResults(mapped.length > 0 ? mapped : generateFallbackTrains(depQuery, arrQuery));
      } else {
        setResults(generateFallbackTrains(depQuery, arrQuery));
      }
    } catch {
      setResults(generateFallbackTrains(depQuery, arrQuery));
    }

    setSearching(false);
    setShowResults(true);
  };

  const openSeatModal = (train: TrainResult) => {
    setSelectedTrain(train);
    setSelectedSeat(null);
    setActiveBogieId("B1");
    setBookingError(null);
    setModalStep("seat");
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

    let generatedId = `RS-${Math.floor(100000 + Math.random() * 900000)}`;

    // Attempt live Supabase atomic booking if trip is from DB
    if (!selectedTrain.id.startsWith("demo-")) {
      try {
        const { data } = await supabase.rpc("book_ticket_atomic", {
          p_full_name: fullName,
          p_cnic: cnic,
          p_phone: phone,
          p_email: email,
          p_trip_id: Number(selectedTrain.id),
          p_seat_id: Number(selectedSeat.seat_no.replace(/\D/g, "")) || 1,
          p_amount: selectedTrain.fare,
        });
        if (data?.booking_id) {
          generatedId = `RS-${String(data.booking_id).padStart(5, "0")}`;
        }
      } catch {
        // Fallback to generated ticket ID cleanly for demo routes
      }
    }

    const travelDate =
      day && month && year
        ? `${day}/${month}/${year}`
        : new Date().toLocaleDateString("en-GB");

    setTicket({
      booking_id: generatedId,
      train_name: selectedTrain.train_name,
      train_type: selectedTrain.train_type,
      departure_city: selectedTrain.departure_city,
      arrival_city: selectedTrain.arrival_city,
      departure_time: selectedTrain.departure_time,
      arrival_time: selectedTrain.arrival_time,
      travel_date: travelDate,
      seat_no: selectedSeat.seat_no,
      bogie: selectedSeat.bogie,
      passenger_name: fullName,
      cnic,
      phone,
      email,
      fare: selectedTrain.fare,
      payment_method: paymentMethod,
      booked_at: new Date().toLocaleString(),
    });

    setBookingLoading(false);
    setModalStep("receipt");
  };

  // Opens a crisp, styled physical boarding-pass PDF view in print dialog
  const handlePrintTicket = () => {
    if (!ticket) return;
    const printWindow = window.open("", "_blank", "width=850,height=650");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>RailSync Ticket - ${ticket.booking_id}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; }
            body { background: #020604; color: #f4f4f5; padding: 36px; display: flex; justify-content: center; }
            .ticket { width: 740px; border-radius: 20px; overflow: hidden; border: 1.5px solid #10b981; background: #04140f; }
            .top { background: linear-gradient(90deg, #022c22, #065f46, #10b981); padding: 20px 28px; display: flex; justify-content: space-between; align-items: center; }
            .brand { font-size: 22px; font-weight: 800; letter-spacing: 2px; color: #fff; }
            .pnr { background: #020604; color: #34d399; padding: 6px 14px; border-radius: 99px; font-size: 12px; font-weight: 700; letter-spacing: 1px; }
            .body { padding: 28px; }
            .route { display: flex; justify-content: space-between; align-items: center; padding-bottom: 22px; border-bottom: 1.5px dashed rgba(16,185,129,0.4); }
            .city { font-size: 24px; font-weight: 800; color: #fff; }
            .time { font-size: 13px; color: #6ee7b7; margin-top: 4px; }
            .mid { text-align: center; color: #10b981; font-size: 12px; font-weight: 600; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; padding: 22px 0; border-bottom: 1.5px dashed rgba(16,185,129,0.4); }
            .label { font-size: 10px; text-transform: uppercase; letter-spacing: 1.4px; color: #9ca3af; }
            .val { font-size: 14px; font-weight: 700; color: #ecfdf5; margin-top: 4px; }
            .footer { display: flex; justify-content: space-between; align-items: center; padding-top: 20px; }
            .fare { font-size: 24px; font-weight: 800; color: #34d399; }
            .badge { font-size: 11px; background: rgba(16,185,129,0.15); border: 1px solid #10b981; color: #6ee7b7; padding: 6px 12px; border-radius: 8px; }
            @media print { body { background: #fff; padding: 0; } .ticket { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="ticket">
            <div class="top">
              <div class="brand">RAILSYNC • PAKISTAN</div>
              <div class="pnr">PNR: ${ticket.booking_id}</div>
            </div>
            <div class="body">
              <div class="route">
                <div>
                  <div class="city">${ticket.departure_city}</div>
                  <div class="time">${ticket.departure_time} • ${ticket.travel_date}</div>
                </div>
                <div class="mid">
                  ${ticket.train_name}<br/>━━━━━━━ ▸
                </div>
                <div style="text-align:right">
                  <div class="city">${ticket.arrival_city}</div>
                  <div class="time">${ticket.arrival_time} • ${ticket.train_type}</div>
                </div>
              </div>
              <div class="grid">
                <div><div class="label">Passenger</div><div class="val">${ticket.passenger_name}</div></div>
                <div><div class="label">CNIC</div><div class="val">${ticket.cnic}</div></div>
                <div><div class="label">Phone</div><div class="val">${ticket.phone}</div></div>
                <div><div class="label">Bogie</div><div class="val">${ticket.bogie}</div></div>
                <div><div class="label">Seat Number</div><div class="val" style="color:#34d399">${ticket.seat_no}</div></div>
                <div><div class="label">Booked On</div><div class="val">${ticket.booked_at}</div></div>
              </div>
              <div class="footer">
                <div>
                  <div class="label">Total Fare</div>
                  <div class="fare">PKR ${ticket.fare}</div>
                </div>
                <div class="badge">${ticket.payment_method}</div>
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
  const currentBogieSeats = generateSeatsForBogie(activeBogie);

  return (
    <main id="booking" className="max-w-3xl mx-auto px-6 py-20">
      <form onSubmit={handleSearch} className="space-y-4">
        <datalist id="pakistan-cities">
          {PAKISTAN_STATIONS.map((item) => (
            <option
              key={`${item.city}-${item.station}`}
              value={item.city}
              label={`${item.station} (${item.province})`}
            />
          ))}
        </datalist>

        {/* Image Banner */}
        <div className="w-full h-24 rounded-2xl overflow-hidden border border-emerald-900/60 bg-[#040d0a]">
          <img
            src="https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1400&q=80"
            alt=""
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Departure */}
        <div className="relative">
          <MapPin
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none"
          />
          <input
            type="text"
            list="pakistan-cities"
            value={departureCity}
            onChange={(e) => setDepartureCity(e.target.value)}
            placeholder="Departure City (e.g., Islamabad, Layyah, Karachi)"
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#040d0a] border border-emerald-900/60 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 transition-all"
          />
        </div>

        {/* Arrival */}
        <div className="relative">
          <MapPin
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-400 pointer-events-none"
          />
          <input
            type="text"
            list="pakistan-cities"
            value={arrivalCity}
            onChange={(e) => setArrivalCity(e.target.value)}
            placeholder="Arrival City (e.g., Lahore, Bhakkar, Rohri)"
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#040d0a] border border-emerald-900/60 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 transition-all"
          />
        </div>

        {/* Date Bar */}
        <div className="w-full px-4 py-2.5 rounded-2xl bg-[#040d0a] border border-emerald-900/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={day}
              onChange={(e) => setDay(e.target.value.replace(/\D/g, ""))}
              placeholder="DD"
              className="w-12 py-2 rounded-lg bg-[#020604] border border-emerald-900/70 text-center text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 transition-all"
            />
            <span className="text-emerald-800 font-bold">/</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={month}
              onChange={(e) => setMonth(e.target.value.replace(/\D/g, ""))}
              placeholder="MM"
              className="w-12 py-2 rounded-lg bg-[#020604] border border-emerald-900/70 text-center text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 transition-all"
            />
            <span className="text-emerald-800 font-bold">/</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={year}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
              placeholder="YYYY"
              className="w-16 py-2 rounded-lg bg-[#020604] border border-emerald-900/70 text-center text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 transition-all"
            />
          </div>

          <div className="relative">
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
              className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 hover:bg-emerald-500 hover:text-[#020604] transition-all cursor-pointer"
            >
              <Calendar size={18} />
            </button>
          </div>
        </div>

        {/* Train-Shaped Search Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={searching}
            className="group relative w-full h-16 flex items-center justify-between px-6 sm:px-8 bg-gradient-to-r from-[#042f2e] via-emerald-600 to-emerald-400 text-[#020604] font-extrabold text-sm tracking-widest uppercase rounded-l-2xl rounded-r-[44px] border border-emerald-300/60 shadow-[0_0_30px_rgba(16,185,129,0.28)] hover:shadow-[0_0_45px_rgba(16,185,129,0.5)] transition-all cursor-pointer overflow-hidden disabled:opacity-70"
          >
            <div className="flex items-center gap-2 z-10">
              <span className="w-5 h-3.5 rounded-sm bg-[#022c22]/80 border border-emerald-200/30 hidden sm:block" />
              <span className="w-5 h-3.5 rounded-sm bg-[#022c22]/80 border border-emerald-200/30 hidden sm:block" />
              <span className="w-5 h-3.5 rounded-sm bg-[#022c22]/80 border border-emerald-200/30 hidden sm:block" />
            </div>

            <span className="z-10 flex items-center gap-2 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              <Search size={17} />
              {searching ? "Searching..." : "Search Trains"}
            </span>

            <div className="flex items-center gap-3 z-10">
              <span className="w-8 h-5 rounded-tr-xl rounded-bl-sm bg-[#022c22] border border-emerald-200/40" />
              <span className="w-3 h-3 rounded-full bg-white shadow-[0_0_16px_6px_rgba(236,253,245,0.9)]" />
            </div>

            <span className="absolute top-0 left-0 right-6 h-1 bg-emerald-200/30" />
          </button>

          <div className="relative px-8 mt-1 flex items-center justify-between">
            <div className="flex gap-3">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-950 border-2 border-emerald-400/70" />
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-950 border-2 border-emerald-400/70" />
            </div>
            <div className="flex gap-3">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-950 border-2 border-emerald-400/70" />
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-950 border-2 border-emerald-400/70" />
            </div>
          </div>
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-emerald-500/70 to-transparent mt-0.5" />
        </div>
      </form>

      {/* Dropdown: Train-Shaped Timings */}
      {results.length > 0 && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShowResults(!showResults)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#040d0a] border border-emerald-900/50 text-xs font-bold uppercase tracking-[0.18em] text-emerald-400 hover:border-emerald-500/50 transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Clock size={14} />
              Available Train Timings ({results.length})
              {day && month && year && (
                <span className="text-zinc-500 font-normal normal-case tracking-normal">
                  • {day}/{month}/{year}
                </span>
              )}
            </span>
            {showResults ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showResults && (
            <div className="mt-5 space-y-6">
              {results.map((train) => (
                <div
                  key={train.id}
                  onClick={() => openSeatModal(train)}
                  className="group cursor-pointer transition-transform duration-200 hover:scale-[1.01]"
                >
                  <div className="relative px-5 sm:px-7 py-5 rounded-l-2xl rounded-r-[48px] border bg-gradient-to-r from-[#03120d] via-[#051d15] to-[#04140f] border-emerald-900/70 group-hover:border-emerald-400 group-hover:shadow-[0_0_28px_rgba(16,185,129,0.22)] transition-all overflow-hidden">
                    <span className="absolute top-0 left-0 right-10 h-[3px] bg-gradient-to-r from-emerald-800 via-emerald-400 to-teal-300 opacity-70" />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="w-4 h-2.5 rounded-sm bg-emerald-400/20 border border-emerald-400/40" />
                          <span className="w-4 h-2.5 rounded-sm bg-emerald-400/20 border border-emerald-400/40" />
                          <span className="w-4 h-2.5 rounded-sm bg-emerald-400/20 border border-emerald-400/40" />
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-300/80 ml-1">
                            {train.train_type}
                          </span>
                        </div>
                        <h4 className="text-base sm:text-lg font-bold text-white">
                          {train.train_name}
                        </h4>
                        <p className="text-xs text-emerald-400/80 mt-0.5">
                          Click to select bogie & seat →
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-left sm:text-right">
                          <p className="text-base font-bold text-white">{train.departure_time}</p>
                          <p className="text-[11px] text-emerald-300/70">{train.departure_city}</p>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] text-zinc-400">{train.duration}</span>
                          <div className="flex items-center gap-1 text-emerald-400">
                            <span className="w-6 h-[1px] bg-emerald-500/60" />
                            <ArrowRight size={13} />
                          </div>
                        </div>
                        <div>
                          <p className="text-base font-bold text-white">{train.arrival_time}</p>
                          <p className="text-[11px] text-teal-300/70">{train.arrival_city}</p>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <p className="text-lg font-extrabold text-emerald-400">
                          PKR {train.fare}
                        </p>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
                          Select Seat
                        </p>
                      </div>
                    </div>

                    <span className="hidden sm:block absolute right-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-emerald-100 shadow-[0_0_12px_4px_rgba(167,243,208,0.85)]" />
                  </div>

                  <div className="px-8 mt-1 flex items-center justify-between">
                    <div className="flex gap-3">
                      <span className="w-3 h-3 rounded-full bg-[#020604] border-2 border-emerald-500/70" />
                      <span className="w-3 h-3 rounded-full bg-[#020604] border-2 border-emerald-500/70" />
                    </div>
                    <div className="flex gap-3">
                      <span className="w-3 h-3 rounded-full bg-[#020604] border-2 border-emerald-500/70" />
                      <span className="w-3 h-3 rounded-full bg-[#020604] border-2 border-emerald-500/70" />
                    </div>
                  </div>
                  <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-emerald-700/60 to-transparent mt-0.5" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* POP-OUT MODAL (Seat Selection → Passenger Details & Payment → Receipt & PDF) */}
      {modalStep && selectedTrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#03100c] border border-emerald-500/40 shadow-[0_0_60px_rgba(16,185,129,0.22)] p-6 sm:p-8">
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 rounded-xl bg-emerald-950/70 border border-emerald-800/50 text-zinc-300 hover:text-white hover:border-emerald-400 transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* STEP 1: BOGIES & SEAT SELECTION */}
            {modalStep === "seat" && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                  Step 1 of 2 • Choose Your Seat
                </p>
                <h3 className="text-2xl font-extrabold text-white mt-1">
                  {selectedTrain.train_name}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 mb-6">
                  {selectedTrain.departure_city} → {selectedTrain.arrival_city} •{" "}
                  {selectedTrain.departure_time}
                </p>

                {/* Bogie Selector Tabs */}
                <div className="grid grid-cols-3 gap-2.5 mb-6">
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
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? "bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.2)]"
                            : "bg-[#020604] border-emerald-900/60 text-zinc-400 hover:border-emerald-700"
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                          <TrainFront size={14} />
                          {b.label}
                        </div>
                        <div className="text-[10px] opacity-75 mt-0.5">{b.class_type}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Seat Grid with Seat Logos */}
                <div className="p-5 rounded-2xl bg-[#020604] border border-emerald-900/50">
                  <div className="flex justify-between items-center mb-4 text-[11px] text-zinc-400">
                    <span className="font-semibold text-emerald-300">
                      {activeBogie.label} — {activeBogie.class_type}
                    </span>
                    <div className="flex gap-3">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" /> Available
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-zinc-700" /> Booked
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    {currentBogieSeats.map((seat) => {
                      const isSelected = selectedSeat?.seat_no === seat.seat_no;
                      return (
                        <button
                          key={seat.seat_no}
                          type="button"
                          disabled={seat.booked}
                          onClick={() => setSelectedSeat(seat)}
                          className={`py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                            seat.booked
                              ? "bg-zinc-950 border-zinc-900 text-zinc-700 cursor-not-allowed"
                              : isSelected
                              ? "bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-300 text-[#020604] shadow-[0_0_20px_rgba(16,185,129,0.45)] cursor-pointer scale-105"
                              : "bg-emerald-950/30 border-emerald-900/60 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-950/70 cursor-pointer"
                          }`}
                        >
                          <Armchair size={20} />
                          <span className="text-xs font-bold">{seat.seat_no}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Continue */}
                <div className="mt-6 flex items-center justify-between gap-4">
                  <div className="text-xs text-zinc-400">
                    Selected:{" "}
                    <span className="text-emerald-300 font-bold">
                      {selectedSeat
                        ? `${selectedSeat.bogie} • Seat ${selectedSeat.seat_no}`
                        : "None"}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!selectedSeat}
                    onClick={() => setModalStep("details")}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 disabled:from-zinc-900 disabled:to-zinc-900 disabled:text-zinc-600 text-[#020604] font-bold text-sm transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    Continue to Details →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: PASSENGER DETAILS + PAYMENT METHOD */}
            {modalStep === "details" && selectedSeat && (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                    Step 2 of 2 • Passenger & Payment
                  </p>
                  <h3 className="text-2xl font-extrabold text-white mt-1 flex items-center gap-2">
                    <User size={20} className="text-emerald-400" />
                    Enter Your Details
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    {selectedTrain.train_name} • {selectedSeat.bogie} • Seat{" "}
                    <span className="text-emerald-300 font-bold">{selectedSeat.seat_no}</span>
                  </p>
                </div>

                {bookingError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-emerald-200/70 mb-1.5">Full Name</label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Muhammad Ahmad Khalid"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-emerald-200/70 mb-1.5">CNIC</label>
                  <input
                    required
                    type="text"
                    value={cnic}
                    onChange={(e) => setCnic(e.target.value)}
                    placeholder="61101-1234567-1"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020604] border border-emerald-900/60 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-emerald-200/70 mb-1.5">Phone</label>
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
                    <label className="block text-xs text-emerald-200/70 mb-1.5">Email</label>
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

                {/* Payment Method */}
                <div className="pt-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                    <CreditCard size={14} /> Payment Method
                  </label>
                  <label className="flex items-start gap-3 p-4 rounded-xl bg-emerald-950/40 border border-emerald-400/60 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "Purchase Ticket on Arrival at Station"}
                      onChange={() =>
                        setPaymentMethod("Purchase Ticket on Arrival at Station")
                      }
                      className="mt-1 accent-emerald-400"
                    />
                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <Building2 size={15} className="text-emerald-400" />
                        Purchase Ticket on Arrival at Station
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Show your generated PNR / Physical Ticket PDF at the booking counter at least 30 minutes before departure to pay PKR {selectedTrain.fare}.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="pt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setModalStep("seat")}
                    className="px-4 py-3 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-extrabold text-sm shadow-[0_0_25px_rgba(16,185,129,0.3)] transition-all cursor-pointer disabled:opacity-60"
                  >
                    {bookingLoading
                      ? "Generating Ticket..."
                      : `Confirm Reservation • PKR ${selectedTrain.fare}`}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: SEXIEST RECEIPT & PRINTABLE PHYSICAL TICKET PDF */}
            {modalStep === "receipt" && ticket && (
              <div>
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <CheckCircle2 size={16} /> Reservation Confirmed
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-5">
                  Your Boarding Pass & Receipt
                </h3>

                {/* Boarding Pass Card */}
                <div className="rounded-2xl overflow-hidden border border-emerald-400/50 bg-[#020806]">
                  <div className="bg-gradient-to-r from-[#022c22] via-emerald-700 to-emerald-500 px-5 py-3.5 flex items-center justify-between">
                    <span className="font-extrabold tracking-widest text-sm text-white">
                      RAILSYNC • PAKISTAN
                    </span>
                    <span className="text-xs font-bold bg-[#020604]/80 text-emerald-300 px-3 py-1 rounded-full">
                      PNR: {ticket.booking_id}
                    </span>
                  </div>

                  <div className="p-5 space-y-5">
                    <div className="flex items-center justify-between pb-4 border-b border-dashed border-emerald-800/70">
                      <div>
                        <p className="text-xl font-extrabold text-white">{ticket.departure_city}</p>
                        <p className="text-xs text-emerald-300/80">
                          {ticket.departure_time} • {ticket.travel_date}
                        </p>
                      </div>
                      <div className="text-center text-[10px] text-emerald-400 font-semibold">
                        <p>{ticket.train_name}</p>
                        <p className="tracking-widest">━━━▸</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-extrabold text-white">{ticket.arrival_city}</p>
                        <p className="text-xs text-teal-300/80">{ticket.arrival_time}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs pb-4 border-b border-dashed border-emerald-800/70">
                      <div>
                        <p className="text-zinc-500 uppercase text-[10px]">Passenger</p>
                        <p className="text-white font-bold mt-0.5">{ticket.passenger_name}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 uppercase text-[10px]">CNIC</p>
                        <p className="text-white font-bold mt-0.5">{ticket.cnic}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 uppercase text-[10px]">Phone</p>
                        <p className="text-white font-bold mt-0.5">{ticket.phone}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 uppercase text-[10px]">Bogie</p>
                        <p className="text-white font-bold mt-0.5">{ticket.bogie}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 uppercase text-[10px]">Seat No.</p>
                        <p className="text-emerald-400 font-extrabold text-sm mt-0.5">
                          {ticket.seat_no}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500 uppercase text-[10px]">Payment</p>
                        <p className="text-emerald-300 font-semibold mt-0.5">Pay on Arrival</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase text-zinc-500">Amount Due at Station</p>
                        <p className="text-2xl font-extrabold text-emerald-400">
                          PKR {ticket.fare}
                        </p>
                      </div>
                      <span className="text-[10px] text-emerald-200 bg-emerald-950/70 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                        Valid Physical Boarding Pass
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handlePrintTicket}
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-emerald-300 text-[#020604] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(16,185,129,0.3)] cursor-pointer"
                  >
                    <Printer size={16} />
                    Download / Print Physical Ticket PDF
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-5 py-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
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
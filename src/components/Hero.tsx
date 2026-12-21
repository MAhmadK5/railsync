"use client";

import React, { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";

interface SnakeTrain {
  trackIndex: number;
  t: number; // Position along track (0 to 1)
  speed: number;
  direction: 1 | -1;
  cars: number;
  carSpacing: number;
  carLength: number;
  carWidth: number;
  alpha: number;
  hue: string;
}

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    // Define smooth winding S-curve track paths
    const trackCount = 5;
    const getTrackPoint = (trackIndex: number, progress: number) => {
      const baseY = ((trackIndex + 0.5) / trackCount) * height;
      const x = -180 + progress * (width + 360);
      const amp = height * (0.06 + (trackIndex % 2) * 0.03);
      const freq = 2.2 + trackIndex * 0.45;
      const phase = trackIndex * 1.4;
      const y = baseY + Math.sin(progress * Math.PI * freq + phase) * amp;
      return { x, y };
    };

    const getTrackAngle = (trackIndex: number, progress: number) => {
      const p1 = getTrackPoint(trackIndex, progress - 0.002);
      const p2 = getTrackPoint(trackIndex, progress + 0.002);
      return Math.atan2(p2.y - p1.y, p2.x - p1.x);
    };

  const palette = [
  "140, 179, 29", // #8CB31D acid lime
  "45, 63, 14",   // #2D3F0E deep olive
  "140, 179, 29", // #8CB31D acid lime
];

    const trains: SnakeTrain[] = Array.from({ length: trackCount }, (_, i) => ({
      trackIndex: i,
      t: Math.random(),
      speed: 0.0012 + Math.random() * 0.0008,
      direction: i % 2 === 0 ? 1 : -1,
      cars: 7 + (i % 4), // Number of connected carriages
      carSpacing: 0.022,
      carLength: 26,
      carWidth: 8,
      alpha: 0.65 + Math.random() * 0.3,
      hue: palette[i % palette.length],
    }));

    const drawRoundedRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const render = () => {
     ctx.fillStyle = "rgba(10, 12, 9, 0.35)";
ctx.fillRect(0, 0, width, height);

      // Draw faint curving railway tracks
      for (let i = 0; i < trackCount; i++) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(16, 185, 129, 0.07)";
        ctx.lineWidth = 1.5;
        const steps = 80;
        for (let s = 0; s <= steps; s++) {
          const p = getTrackPoint(i, s / steps);
          if (s === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Draw each snake-like articulated train
      trains.forEach((train) => {
        for (let c = train.cars - 1; c >= 0; c--) {
          const carT = train.t - train.direction * c * train.carSpacing;
          if (carT < -0.15 || carT > 1.15) continue;

          const pos = getTrackPoint(train.trackIndex, carT);
          const angle = getTrackAngle(train.trackIndex, carT);
          const isHead = c === 0;
          const fade = 1 - c / (train.cars + 2);

          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(train.direction === 1 ? angle : angle + Math.PI);

          if (isHead) {
            // Headlight glow cone
            const beam = ctx.createRadialGradient(
              train.carLength / 2,
              0,
              2,
              train.carLength / 2 + 55,
              0,
              75
            );
            beam.addColorStop(0, `rgba(236, 253, 245, ${train.alpha * 0.4})`);
            beam.addColorStop(0.5, `rgba(${train.hue}, ${train.alpha * 0.12})`);
            beam.addColorStop(1, "rgba(16, 185, 129, 0)");
            ctx.fillStyle = beam;
            ctx.beginPath();
            ctx.moveTo(train.carLength / 2, -3);
            ctx.lineTo(train.carLength / 2 + 120, -32);
            ctx.lineTo(train.carLength / 2 + 120, 32);
            ctx.lineTo(train.carLength / 2, 3);
            ctx.closePath();
            ctx.fill();

            // Sleek locomotive body
            drawRoundedRect(
              -train.carLength / 2,
              -train.carWidth / 2 - 1,
              train.carLength + 4,
              train.carWidth + 2,
              5
            );
            ctx.fillStyle = `rgba(236, 253, 245, ${train.alpha})`;
            ctx.shadowColor = `rgba(${train.hue}, 0.9)`;
            ctx.shadowBlur = 16;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Windshield accent
            drawRoundedRect(2, -train.carWidth / 2 + 1, 7, train.carWidth - 2, 2);
            ctx.fillStyle = "#022c22";
            ctx.fill();
          } else {
            // Connector link to car ahead
            ctx.strokeStyle = `rgba(${train.hue}, ${train.alpha * fade * 0.6})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(train.carLength / 2, 0);
            ctx.lineTo(train.carLength / 2 + 8, 0);
            ctx.stroke();

            // Carriage body
            drawRoundedRect(
              -train.carLength / 2,
              -train.carWidth / 2,
              train.carLength,
              train.carWidth,
              3
            );
            ctx.fillStyle = `rgba(${train.hue}, ${train.alpha * fade * 0.85})`;
            ctx.shadowColor = `rgba(${train.hue}, 0.45)`;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Subtle glowing carriage windows
            ctx.fillStyle = `rgba(236, 253, 245, ${train.alpha * fade * 0.55})`;
            for (let w = -8; w <= 6; w += 7) {
              ctx.fillRect(w, -1.5, 4, 3);
            }
          }

          ctx.restore();
        }

        // Advance train along track
        train.t += train.speed * train.direction;

        // Loop back smoothly
        if (train.direction === 1 && train.t - train.cars * train.carSpacing > 1.15) {
          train.t = -0.1;
        } else if (
          train.direction === -1 &&
          train.t + train.cars * train.carSpacing < -0.15
        ) {
          train.t = 1.1;
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section className="relative h-[88vh] min-h-[560px] w-full overflow-hidden border-b border-emerald-900/30 bg-[#020604] flex items-center justify-center">
      {/* Live Snake-Train Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full pointer-events-none"
      />

      {/* Radial Vignette for Text Contrast */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(2,6,4,0.35)_0%,_rgba(2,6,4,0.88)_100%)]" />

      {/* Minimal Center Content */}
      <div className="relative z-10 text-center px-6">
        <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white">
          RAIL<span className="text-emerald-400">SYNC</span>
        </h2>

        <p className="mt-4 text-sm md:text-base text-emerald-100/60 tracking-wide">
          Precision rail reservations. Zero conflicts.
        </p>

        <a
          href="#booking"
          className="mt-8 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-[#020604] font-bold text-sm shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_45px_rgba(16,185,129,0.5)] transition-all"
        >
          Book a Seat
          <ArrowDown size={15} />
        </a>
      </div>
    </section>
  );
}
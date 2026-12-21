"use client";

import React, { useEffect, useRef } from "react";

interface ArticulatedTrain {
  trackIndex: number;
  t: number;
  speed: number;
  direction: 1 | -1;
  cars: number;
  carSpacing: number;
  carLength: number;
  carWidth: number;
  alpha: number;
  rgb: string;
}

interface TrainTracksBgProps {
  className?: string;
  trackCount?: number;
}

export default function TrainTracksBg({
  className = "",
  trackCount = 5,
}: TrainTracksBgProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const getTrackPoint = (trackIndex: number, progress: number) => {
      const baseY = ((trackIndex + 0.5) / trackCount) * height;
      const x = -180 + progress * (width + 360);
      const amp = height * (0.055 + (trackIndex % 2) * 0.025);
      const freq = 2.0 + trackIndex * 0.4;
      const phase = trackIndex * 1.4;
      const y = baseY + Math.sin(progress * Math.PI * freq + phase) * amp;
      return { x, y };
    };

    const getTrackAngle = (trackIndex: number, progress: number) => {
      const p1 = getTrackPoint(trackIndex, progress - 0.002);
      const p2 = getTrackPoint(trackIndex, progress + 0.002);
      return Math.atan2(p2.y - p1.y, p2.x - p1.x);
    };

    // Restrained transit palette: heritage green, muted leaf green, steel zinc
    const palette = ["21, 128, 61", "34, 197, 94", "113, 113, 122"];

    const trains: ArticulatedTrain[] = Array.from({ length: trackCount }, (_, i) => ({
      trackIndex: i,
      t: Math.random(),
      speed: 0.0009 + Math.random() * 0.0006,
      direction: i % 2 === 0 ? 1 : -1,
      cars: 7 + (i % 3),
      carSpacing: 0.022,
      carLength: 24,
      carWidth: 7,
      alpha: 0.55 + Math.random() * 0.25,
      rgb: palette[i % palette.length],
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

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural rail lines
      for (let i = 0; i < trackCount; i++) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1;
        const steps = 90;
        for (let s = 0; s <= steps; s++) {
          const p = getTrackPoint(i, s / steps);
          if (s === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Draw articulated trains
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
            // Subtle headlight beam wedge
            const beam = ctx.createLinearGradient(
              train.carLength / 2,
              0,
              train.carLength / 2 + 88,
              0
            );
            beam.addColorStop(0, `rgba(255, 255, 255, ${train.alpha * 0.16})`);
            beam.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = beam;
            ctx.beginPath();
            ctx.moveTo(train.carLength / 2, -2);
            ctx.lineTo(train.carLength / 2 + 88, -22);
            ctx.lineTo(train.carLength / 2 + 88, 22);
            ctx.lineTo(train.carLength / 2, 2);
            ctx.closePath();
            ctx.fill();

            // Lead locomotive
            drawRoundedRect(
              -train.carLength / 2,
              -train.carWidth / 2 - 0.5,
              train.carLength + 3,
              train.carWidth + 1,
              3.5
            );
            ctx.fillStyle = `rgba(244, 244, 245, ${train.alpha * 0.9})`;
            ctx.fill();

            // Windshield slit
            drawRoundedRect(2, -train.carWidth / 2 + 1.2, 6, train.carWidth - 2.4, 1.2);
            ctx.fillStyle = "#0A0A0B";
            ctx.fill();
          } else {
            // Coupler bar
            ctx.strokeStyle = `rgba(${train.rgb}, ${train.alpha * fade * 0.55})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(train.carLength / 2, 0);
            ctx.lineTo(train.carLength / 2 + 8, 0);
            ctx.stroke();

            // Carriage
            drawRoundedRect(
              -train.carLength / 2,
              -train.carWidth / 2,
              train.carLength,
              train.carWidth,
              2
            );
            ctx.fillStyle = `rgba(${train.rgb}, ${train.alpha * fade * 0.8})`;
            ctx.fill();

            // Minimal window ticks
            ctx.fillStyle = `rgba(244, 244, 245, ${train.alpha * fade * 0.35})`;
            for (let w = -8; w <= 5; w += 6) {
              ctx.fillRect(w, -1.2, 3.5, 2.4);
            }
          }

          ctx.restore();
        }
      });
    };

    const render = () => {
      drawFrame();

      trains.forEach((train) => {
        train.t += train.speed * train.direction;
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

    if (prefersReducedMotion) {
      drawFrame();
    } else {
      render();
    }

    return () => {
      ro.disconnect();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [trackCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`h-full w-full pointer-events-none ${className}`}
    />
  );
}
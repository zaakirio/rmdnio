"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useQibla } from "@/hooks/useQibla";

function drawCompass(
  canvas: HTMLCanvasElement,
  needleAngle: number,
  bearing: number | null
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.42;

  ctx.clearRect(0, 0, size, size);

  // Outer ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cardinal directions
  const cardinals = ["N", "E", "S", "W"];
  const cardinalAngles = [0, 90, 180, 270];
  ctx.font = `bold ${size * 0.08}px Inter, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  cardinalAngles.forEach((angle, i) => {
    const rad = (angle - needleAngle) * (Math.PI / 180);
    const x = cx + (r - 18) * Math.sin(rad);
    const y = cy - (r - 18) * Math.cos(rad);
    ctx.fillStyle = cardinals[i] === "N" ? "#e87854" : "rgba(255,255,255,0.5)";
    ctx.fillText(cardinals[i], x, y);
  });

  // Tick marks
  for (let i = 0; i < 36; i++) {
    const angle = ((i * 10 - needleAngle) * Math.PI) / 180;
    const isMajor = i % 9 === 0;
    const rOuter = r - 4;
    const rInner = r - (isMajor ? 14 : 8);
    ctx.beginPath();
    ctx.moveTo(cx + rOuter * Math.sin(angle), cy - rOuter * Math.cos(angle));
    ctx.lineTo(cx + rInner * Math.sin(angle), cy - rInner * Math.cos(angle));
    ctx.strokeStyle = isMajor ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.stroke();
  }

  // Qibla needle
  if (bearing !== null) {
    const needleRad = (0) * (Math.PI / 180); // Qibla is at 0° relative to needle
    const nLen = r * 0.55;
    const nWidth = size * 0.025;

    ctx.save();
    ctx.translate(cx, cy);

    // Arrow body
    ctx.beginPath();
    ctx.moveTo(nWidth, 0);
    ctx.lineTo(0, -nLen);
    ctx.lineTo(-nWidth, 0);
    ctx.lineTo(0, nLen * 0.3);
    ctx.closePath();
    ctx.fillStyle = "#c9a84c";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();
}

export default function QiblaCompass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qibla = useQibla();

  useEffect(() => {
    if (!canvasRef.current) return;
    const angle = qibla.needleAngle ?? 0;
    drawCompass(canvasRef.current, angle, qibla.bearing);
  }, [qibla.needleAngle, qibla.bearing]);

  return (
    <section className="w-full px-4 pb-4">
      <div className="glass rounded-2xl p-4 flex flex-col items-center gap-3">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="arabic text-lg text-white" dir="rtl" lang="ar">اتجاه القبلة</span>
          <span className="text-white/40 text-xs ml-1">Qibla Direction</span>
        </div>

        {/* Canvas compass */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={200}
            height={200}
            className="rounded-full"
            aria-label={`Qibla direction: ${qibla.bearing !== null ? Math.round(qibla.bearing) + "°" : "unknown"}`}
          />
          {/* Kaaba icon at center */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-lg">🕋</span>
          </div>
        </div>

        {/* Bearing info */}
        {qibla.bearing !== null ? (
          <p className="text-white/60 text-sm">
            {Math.round(qibla.bearing)}° from North
          </p>
        ) : null}

        {/* iOS permission request */}
        {!qibla.permissionGranted && !qibla.permissionDenied && (
          <button
            onClick={qibla.requestPermission}
            className="mt-1 px-4 py-2 text-sm rounded-xl border border-white/20 text-white/70 hover:bg-white/10 transition-colors"
          >
            Enable compass
          </button>
        )}

        {qibla.permissionDenied && (
          <p className="text-white/40 text-xs text-center">
            Compass requires device orientation permission.
          </p>
        )}

        {qibla.bearing === null && (
          <p className="text-white/40 text-xs text-center">
            Location required for Qibla direction
          </p>
        )}
      </div>
    </section>
  );
}

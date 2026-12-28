"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a single 16:9 frame (1600x900 virtual coordinates) of the MiTarima.top architectural
 * flooring scroll film matching Ravel's 5-act tactile choreography:
 * 0-3.5s: Cream acoustic underlayment & pale brushed timber hills + crimson laser layout sphere
 * 3.5-6.2s: Deep cobalt mineral-core waterproof SPC wave (#0a2a9c) locking click planks ("SPC.")
 * 6.2-9.2s: Warm golden oak & herringbone parquet dunes (#7a4a00) with satin grain ("Roble.")
 * 9.2-12.2s: Rapid pull-back revealing layered floor assembly & crisp mitered skirting ("Espera.")
 * 12.2-15.0s: Full sunlit architectural interior-to-deck reveal framed by the crimson layout line ("Un hogar.")
 */
function renderFloorSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOak = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pHome = seg(t, 11.1, 14.3);

  // ACT 1: Cream underlayment & brushed pale timber hills (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pHome < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pHome * 0.85);
    const shiftX = -t * 145;

    ctx.fillStyle = "#ddd0c5";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 515 + Math.sin((x - shiftX * 0.35) * 0.0042) * 58 + Math.cos(x * 0.0085) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f2e7de";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 620 + Math.sin((x - shiftX * 0.65) * 0.005 + 1.1) * 70;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Fine architectural plank & grain lines
    ctx.strokeStyle = "rgba(122,74,0,0.14)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const baseY = 590 + i * 26;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const y = baseY + Math.sin((x - shiftX * 0.65) * 0.005 + 1.1) * 52;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ACT 2: Deep Cobalt Waterproof SPC Mineral Wave (2.2..7.6s)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(pCobalt * 1.15, 0, 1);
    const waveX = (t - 3.0) * 190;

    // Back waterproof wave
    ctx.fillStyle = "#1639b5";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 470 + Math.sin((x + waveX * 0.5) * 0.0048) * 84 + Math.cos(x * 0.0025) * 32;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground deep cobalt SPC core crest
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y = 575 + Math.sin((x + waveX * 0.9) * 0.0058 + 0.8) * 76;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Interlocking click-profile plank silhouettes riding the crest
    ctx.strokeStyle = "rgba(236,224,216,0.34)";
    ctx.lineWidth = 3;
    for (let row = 0; row < 6; row++) {
      const y0 = 595 + row * 48;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      for (let x = 0; x <= W; x += 260) {
        const offset = (row % 2) * 130;
        const px = x + offset - ((waveX * 0.4) % 260);
        ctx.moveTo(px, y0 - 14);
        ctx.lineTo(px + 245, y0 - 14);
        ctx.lineTo(px + 245, y0 + 18);
        ctx.lineTo(px, y0 + 18);
        ctx.closePath();
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ACT 3: Golden Oak & Ochre Herringbone Parquet Dunes (5.4..10.6s)
  if (pOak > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(pOak * 1.15, 0, 1);
    const duneX = (t - 6.0) * 170;

    ctx.fillStyle = "#c8964e";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 465 + Math.sin((x - duneX * 0.45) * 0.004) * 78;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#966018";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 575 + Math.sin((x - duneX * 0.8) * 0.0052 + 1.4) * 82;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle geometric herringbone chevron grooves
    ctx.strokeStyle = "rgba(236,224,216,0.28)";
    ctx.lineWidth = 2.5;
    for (let x = -120; x < W + 120; x += 110) {
      for (let y = 540; y < H + 80; y += 56) {
        const px = x - ((duneX * 0.35) % 110);
        ctx.beginPath();
        ctx.moveTo(px, y + 28);
        ctx.lineTo(px + 55, y);
        ctx.lineTo(px + 110, y + 28);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ACT 4: Rapid Pull-Back — Layered Cross-Section Assembly (8.2..12.2s)
  if (pPullback > 0.01 && pHome < 0.92) {
    ctx.save();
    ctx.globalAlpha = clamp(pPullback * (1 - pHome * 0.9), 0, 1);
    const lift = easeOutCubic(pPullback);
    const bandH = 92;
    const baseY = 230 + (1 - lift) * 160;

    // 4 Stacked Precision Floor Layers
    const layers = [
      { color: "#f1e6dc", label: "Barrera Vapor + XPS" },
      { color: "#0a2a9c", label: "Núcleo Mineral SPC" },
      { color: "#9c6720", label: "Capa Roble Sincronizado" },
      { color: "#3d2718", label: "Tarima Exterior WPC" },
    ];
    layers.forEach((ly, idx) => {
      const y = baseY + idx * (bandH + 14);
      ctx.fillStyle = ly.color;
      ctx.fillRect(140, y, W - 280, bandH);
      ctx.strokeStyle = "rgba(16,13,12,0.18)";
      ctx.lineWidth = 2;
      ctx.strokeRect(140, y, W - 280, bandH);
    });
    ctx.restore();
  }

  // ACT 5: Full Architectural Interior-to-Terrace Reveal (11.1..15.0s)
  if (pHome > 0.01) {
    ctx.save();
    const k = easeOutCubic(pHome);
    ctx.globalAlpha = k;

    // Warm plaster studio wall
    ctx.fillStyle = "#e6dad2";
    ctx.fillRect(0, 0, W, H);

    // Architectural window opening onto outdoor deck light
    const winX = 460;
    const winY = 175;
    const winW = 680;
    const winH = 390;
    ctx.fillStyle = "#f7efe8";
    ctx.fillRect(winX, winY, winW, winH);
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 7;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.beginPath();
    ctx.moveTo(winX + winW * 0.5, winY);
    ctx.lineTo(winX + winW * 0.5, winY + winH);
    ctx.stroke();

    // Outdoor WPC deck visible beyond terrace glass
    ctx.fillStyle = "#7a4a00";
    ctx.fillRect(winX + 4, winY + winH - 96, winW - 8, 92);
    ctx.strokeStyle = "rgba(16,13,12,0.35)";
    ctx.lineWidth = 2;
    for (let x = winX + 44; x < winX + winW; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, winY + winH - 96);
      ctx.lineTo(x - 16, winY + winH - 4);
      ctx.stroke();
    }

    // Crisp white skirting board across the room
    const floorHorizon = 565;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, floorHorizon - 34, W, 34);
    ctx.strokeStyle = "rgba(16,13,12,0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorHorizon - 34);
    ctx.lineTo(W, floorHorizon - 34);
    ctx.stroke();

    // Perspective interior oak & SPC floor bands
    const floorGrad = ctx.createLinearGradient(0, floorHorizon, 0, H);
    floorGrad.addColorStop(0, "#d4aa74");
    floorGrad.addColorStop(0.55, "#b6803d");
    floorGrad.addColorStop(1, "#8c591c");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorHorizon, W, H - floorHorizon);

    // Perspective plank lines converging to center
    ctx.strokeStyle = "rgba(16,13,12,0.22)";
    ctx.lineWidth = 2.2;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * 74, floorHorizon);
      ctx.lineTo(W * 0.5 + i * 245, H);
      ctx.stroke();
    }
    for (let row = 1; row <= 5; row++) {
      const ry = floorHorizon + Math.pow(row / 5, 1.55) * (H - floorHorizon);
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(W, ry);
      ctx.stroke();
    }

    // Accent cobalt architectural rug / SPC sample mat
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(575, 650);
    ctx.lineTo(1025, 650);
    ctx.lineTo(1140, 820);
    ctx.lineTo(460, 820);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // CONTINUOUS CRIMSON LAYOUT THREAD & ROLLING CHALK-REEL SPHERE ACROSS ALL 5 ACTS
  const progress = clamp(t / 15, 0, 1);
  const ballX =
    t < 11.2
      ? 240 + progress * 1160 + Math.sin(t * 1.1) * 55
      : 800 + (1 - seg(t, 11.2, 14.4)) * 340;
  const ballY =
    t < 11.2
      ? 520 + Math.sin(t * 1.45) * 115 - seg(t, 8.2, 11.2) * 160
      : 735 - (1 - seg(t, 11.2, 14.4)) * 220;

  ctx.save();
  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 620);
  const steps = 42;
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const tx = u * ballX;
    const ty =
      620 +
      (ballY - 620) * u +
      Math.sin(u * Math.PI * 2.5 - t * 0.85) * 58 * (1 - u * 0.65);
    ctx.lineTo(tx, ty);
  }
  ctx.stroke();

  // Rolling Crimson Marker Sphere (Chalk-line spool aesthetic)
  const r = 44 - seg(t, 11.2, 14.5) * 14;
  ctx.translate(ballX, ballY);
  ctx.rotate(progress * Math.PI * 5);
  ctx.fillStyle = "#c8101a";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#7d070d";
  ctx.lineWidth = 3;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.arc(0, k * (r * 0.34), r * 0.82, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
  ctx.restore();
}

export default function RavelFloorScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);

  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtual = document.createElement("canvas");
    virtual.width = 1600;
    virtual.height = 900;
    const vctx = virtual.getContext("2d");
    if (!vctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = Math.max(1, window.innerHeight);
    let isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
    let railTravel = 200;
    let s = 0;
    let lastDrawnS = -99;
    let lastTime = performance.now();
    let rafId = 0;

    const overlays: {
      ref: React.RefObject<HTMLDivElement | null>;
      timings: [number, number, number, number];
    }[] = [
      { ref: s0Ref, timings: [-1, -0.5, 0.3, 0.55] },
      { ref: s1Ref, timings: [1.4, 1.65, 2.05, 2.25] },
      { ref: s2Ref, timings: [2.85, 3.1, 3.55, 3.75] },
      { ref: s3Ref, timings: [4.2, 4.32, 4.55, 4.68] },
      { ref: s4Ref, timings: [5.15, 5.5, 9, 10] },
    ];

    function layout() {
      if (!canvas) return;
      stageHeight = Math.max(1, window.innerHeight);
      isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const dpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 2)
        : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(stageHeight * dpr));

      if (railRef.current) {
        railTravel = Math.max(40, railRef.current.clientHeight - 22);
      }
      lastDrawnS = -99;
    }

    function drawFrame(currentS: number) {
      if (!canvas || !ctx || !vctx) return;
      let t: number;
      if (reducedMotion) {
        if (currentS < 0.9) t = 0;
        else if (currentS < 2.5) t = 5.04;
        else if (currentS < 4.0) t = 7.62;
        else if (currentS < 5.0) t = 11.0;
        else t = 15.0;
      } else {
        t = evalFilmTime(clamp(currentS, 0, 6));
      }

      renderFloorSceneToVirtual(vctx, t);

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      if (isMobile) {
        // Non-cropped bottom-aligned mobile framing with exact 361-frame sky continuity
        const frameIdx = clamp(Math.round(t * 24), 0, 360);
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        const zoom = evalZoom(t);
        const pan = evalPan(t);
        const drawW = cw / zoom;
        const drawH = (drawW * 900) / 1600;
        const drawX = clamp(cw * 0.5 - pan * drawW, cw - drawW, 0);
        const drawY = ch - drawH;

        ctx.drawImage(virtual, 0, 0, 1600, 900, drawX, drawY, drawW, drawH);

        // Seamless 13% top sky gradient over the image
        const gradH = drawH * 0.13;
        const grad = ctx.createLinearGradient(0, drawY, 0, drawY + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, "rgba(228,217,212,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, drawY, cw, gradH + 2);
      } else {
        // Desktop centered cover fit
        const scale = Math.max(cw / 1600, ch / 900);
        const drawW = 1600 * scale;
        const drawH = 900 * scale;
        const drawX = (cw - drawW) * 0.5;
        const drawY = (ch - drawH) * 0.5;
        ctx.drawImage(virtual, 0, 0, 1600, 900, drawX, drawY, drawW, drawH);
      }
    }

    function updateOverlays(currentS: number) {
      for (const item of overlays) {
        const el = item.ref.current;
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = item.timings;
        const active = currentS >= inFrom && currentS <= outTo;
        el.style.visibility = active ? "visible" : "hidden";
        if (!active) continue;

        const spans = el.querySelectorAll<HTMLElement>(".ln > span");
        spans.forEach((sp, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(currentS, inFrom + gap, inTo + gap));
          const b = seg(currentS, outFrom, outTo);
          const yPct = ((1 - a) - b * b) * 112;
          sp.style.transform = `translateY(${yPct.toFixed(2)}%)`;
        });

        const btn = el.querySelector<HTMLElement>("[data-fade-btn]");
        if (btn) {
          const a = easeOutCubic(seg(currentS, inFrom, inTo));
          const b = seg(currentS, outFrom, outTo);
          btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        }
      }
    }

    function updateRailAndNav(currentS: number) {
      const p = clamp(currentS / 6, 0, 1);
      if (discRef.current) {
        discRef.current.style.transform = `translateY(${(p * railTravel).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
      }
      if (railRef.current) {
        railRef.current.style.opacity = currentS > 6.3 ? "0" : "1";
      }
      window.dispatchEvent(new CustomEvent("mitarima-film-scroll", { detail: { s: currentS } }));
    }

    function tick(now: number) {
      const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) {
          s = goal;
        } else {
          s += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(s - lastDrawnS) > 0.0001) {
        if (s <= 7.1) {
          drawFrame(s);
          updateOverlays(s);
        }
        updateRailAndNav(s);
        lastDrawnS = s;
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    s = window.scrollY / stageHeight;
    drawFrame(s);
    updateOverlays(s);
    updateRailAndNav(s);
    lastDrawnS = s;

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rotating Crimson Chalk-Spool Marker */}
      <div className="ravel-rail" ref={railRef} aria-hidden="true">
        <div className="ravel-rail-line" />
        <div className="ravel-rail-disc" ref={discRef}>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M5 9 C9 6, 15 6, 19 9" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M4 12 C9 9.5, 15 9.5, 20 12" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M5 15 C9 13, 15 13, 19 15" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M7 18 C10 16.5, 14 16.5, 17 18" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M9 5.5 C11 7, 13 7, 15 5.5" fill="none" stroke="#7d070d" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Secuencia interactiva de un cordel de replanteo rojo recorriendo mantas aislantes crema, olas de suelo vinílico SPC cobalto y dunas de roble en espiga hasta revelar un salón y terraza recién renovados"
          />

          {/* Overlay s0: Opening */}
          <div ref={s0Ref} className="ravel-say">
            <div
              className="ravel-say-s0"
              style={{ position: "absolute", left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza con</span>
                </span>
                <span className="ln">
                  <span>una tabla.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em", maxWidth: "24em" }}>
                <span className="ln">
                  <span>Pisos laminados, vinílicos SPC, parquet y exterior al milímetro.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Overlay s1: Cobalt SPC Beat */}
          <div ref={s1Ref} className="ravel-say">
            <div
              className="ravel-say-s1"
              style={{ position: "absolute", left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>SPC.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Impermeable en cocina y baño.</span>
                </span>
              </p>
              <div className="ln">
                <span>
                  <a href="#interior-spc" className="more">
                    Ver vinílicos y cálculo
                  </a>
                </span>
              </div>
            </div>
          </div>

          {/* Overlay s2: Golden Oak Beat */}
          <div ref={s2Ref} className="ravel-say">
            <div
              className="ravel-say-s2"
              style={{ position: "absolute", left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Roble.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Veta sincronizada y calidez acústica.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Overlay s3: Wait Beat */}
          <div ref={s3Ref} className="ravel-say">
            <div
              className="ravel-say-s3"
              style={{
                position: "absolute",
                left: "62%",
                top: "60%",
                color: "#ffffff",
                fontWeight: 900,
                letterSpacing: "-0.055em",
                lineHeight: 0.88,
                fontSize: "clamp(34px, 4.6vw, 84px)",
                textShadow: "0 6px 26px rgba(16,13,12,0.45)",
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </div>
          </div>

          {/* Overlay s4: Full Architectural Reveal */}
          <div ref={s4Ref} className="ravel-say">
            <h2
              className="ravel-h ravel-say-s4-h2"
              style={{
                position: "absolute",
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <span className="ln">
                <span>Un</span>
              </span>
              <span className="ln">
                <span>hogar.</span>
              </span>
            </h2>

            <p
              className="sub ravel-say-s4-sub"
              style={{
                position: "absolute",
                left: "var(--pad)",
                bottom: "36px",
                maxWidth: "16em",
                margin: 0,
              }}
            >
              <span className="ln">
                <span>Calcula cajas, zócalos, merma y presupuesto exacto sin errores.</span>
              </span>
            </p>

            <div
              className="ravel-say-s4-btn"
              data-fade-btn=""
              style={{
                position: "absolute",
                right: "calc(var(--pad) + 36px)",
                bottom: "32px",
              }}
            >
              <a href="#calculadora" className="btn">
                Calcular mi piso
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

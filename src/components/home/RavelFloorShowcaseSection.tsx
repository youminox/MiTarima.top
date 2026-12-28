"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelFloorShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="pisos" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Layout Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="pisos-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos terrenos.
          <br />
          Un corte exacto.
        </h2>

        {/* Row 1: Interior Laminate, Waterproof SPC & Herringbone Parquet */}
        <article id="interior-spc" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de sección de piso interior: base aislante acústica, núcleo rígido SPC impermeable cobalto y lamas de roble natural en espiga"
            >
              {/* Architectural Isometric Floor Layers */}
              <polygon points="300,90 520,210 300,330 80,210" fill="#d9b078" stroke="#100d0c" strokeWidth="5" />
              {/* Herringbone pattern lines on top surface */}
              <path d="M160,166 L260,220 L205,250 L105,196" fill="#c49252" stroke="#100d0c" strokeWidth="3" />
              <path d="M260,112 L360,166 L305,196 L205,142" fill="#e2be8a" stroke="#100d0c" strokeWidth="3" />
              <path d="M360,166 L460,220 L405,250 L305,196" fill="#b98342" stroke="#100d0c" strokeWidth="3" />
              <path d="M260,220 L360,274 L305,304 L205,250" fill="#cfa062" stroke="#100d0c" strokeWidth="3" />

              {/* SPC Cobalt Waterproof Core Layer */}
              <polygon points="80,255 300,375 520,255 520,305 300,425 80,305" fill="#0a2a9c" stroke="#100d0c" strokeWidth="5" />
              <polygon points="80,210 300,330 520,210 520,255 300,375 80,255" fill="#7a4a00" stroke="#100d0c" strokeWidth="5" />

              {/* Acoustic XPS / IXPE Base Layer */}
              <polygon points="80,305 300,425 520,305 520,350 300,470 80,350" fill="#f6eee9" stroke="#100d0c" strokeWidth="5" />

              {/* Crimson expansion gap callout marker */}
              <circle cx="485" cy="185" r="24" fill="#c8101a" />
              <path d="M475,185 L495,185 M485,175 L485,195" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>

          <div className="row-copy">
            <h3>Interior y SPC.</h3>
            <p>
              Laminados AC5 de veta sincronizada, vinílicos SPC 100% impermeables para cocinas y
              baños, y parquet multicapa en espiga con la base aislante exacta para no romper el clic.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button type="button" onClick={scrollToCalculator} className="btn">
                Calcular cajas y zócalo
              </button>
              <a href="#analisis-visuales" className="more">
                Ver rankings de herramientas
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Outdoor Composite WPC & Tropical Hardwood Decking */}
        <article id="exterior-deck" className="row">
          <div
            className="row-copy row-second-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Exterior WPC.</h3>
            <p>
              Baldosas clic 30×30 sin obras para balcones, tarima composite encapsulada sobre plots
              regulables y maderas de acacia o ipé protegidas contra sol UV, lluvia y cloro.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button type="button" onClick={scrollToCalculator} className="btn">
                Calcular rastreles y deck
              </button>
              <a href="/categoria/tarima-exterior-deck/" className="more">
                Explorar tarima exterior
              </a>
            </div>
          </div>

          <div
            ref={visual2Ref}
            className="row-visual row-second-visual"
            style={{ order: 2 }}
          >
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de tarima de exterior composite WPC y baldosas modulares de madera con rastreles, drenaje y fijación oculta inoxidable"
            >
              {/* Drainage base grid & pedestals */}
              <rect x="85" y="385" width="430" height="36" rx="8" fill="#100d0c" />
              <rect x="125" y="421" width="52" height="58" rx="6" fill="#3a3330" stroke="#100d0c" strokeWidth="4" />
              <rect x="274" y="421" width="52" height="58" rx="6" fill="#3a3330" stroke="#100d0c" strokeWidth="4" />
              <rect x="423" y="421" width="52" height="58" rx="6" fill="#3a3330" stroke="#100d0c" strokeWidth="4" />

              {/* WPC Encapsulated Decking Planks with open drainage gaps */}
              {[0, 1, 2, 3].map((i) => (
                <g key={i} transform={`translate(${95 + i * 106}, 140)`}>
                  <rect x="0" y="0" width="90" height="245" rx="10" fill={i % 2 === 0 ? "#8a561e" : "#7a4a00"} stroke="#100d0c" strokeWidth="4.5" />
                  <line x1="22" y1="16" x2="22" y2="228" stroke="#ece0d8" strokeOpacity="0.28" strokeWidth="3" />
                  <line x1="45" y1="16" x2="45" y2="228" stroke="#ece0d8" strokeOpacity="0.28" strokeWidth="3" />
                  <line x1="68" y1="16" x2="68" y2="228" stroke="#ece0d8" strokeOpacity="0.28" strokeWidth="3" />
                </g>
              ))}

              {/* Hidden Stainless Clip Highlights */}
              <circle cx="193" cy="260" r="14" fill="#c8101a" stroke="#ffffff" strokeWidth="3" />
              <circle cx="299" cy="260" r="14" fill="#c8101a" stroke="#ffffff" strokeWidth="3" />
              <circle cx="405" cy="260" r="14" fill="#c8101a" stroke="#ffffff" strokeWidth="3" />
            </svg>
          </div>
        </article>
      </div>
    </section>
  );
}

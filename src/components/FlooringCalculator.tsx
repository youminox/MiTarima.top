"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import { openMiTarimaChat } from "@/lib/chat-constants";

type FloorSystemId =
  | "laminado"
  | "spc"
  | "autoadhesivo"
  | "parquet"
  | "wpc-deck"
  | "baldosas-30x30";

type PatternId = "recto" | "diagonal" | "espiga";

interface RoomZone {
  id: string;
  name: string;
  lengthM: number;
  widthM: number;
  doors: number;
}

interface FloorPreset {
  id: FloorSystemId;
  label: string;
  shortLabel: string;
  plankLengthMm: number;
  plankWidthMm: number;
  boxCoverageM2: number;
  planksPerBox: number;
  defaultPriceM2: number;
  underlayPriceM2: number;
  skirtingPriceM: number;
  needsUnderlay: boolean;
  needsSkirting: boolean;
  isOutdoorJoist: boolean;
  isOutdoorClickTile: boolean;
  expansionGapMm: string;
  notes: string;
  recommendedTools: {
    name: string;
    reason: string;
    queryES: string;
    queryUS: string;
    slug: string;
  }[];
}

const FLOOR_PRESETS: Record<FloorSystemId, FloorPreset> = {
  laminado: {
    id: "laminado",
    label: "Suelo Laminado Clic (AC4 / AC5)",
    shortLabel: "Laminado Clic",
    plankLengthMm: 1285,
    plankWidthMm: 192,
    boxCoverageM2: 2.22,
    planksPerBox: 9,
    defaultPriceM2: 19.5,
    underlayPriceM2: 2.8,
    skirtingPriceM: 4.5,
    needsUnderlay: true,
    needsSkirting: true,
    isOutdoorJoist: false,
    isOutdoorClickTile: false,
    expansionGapMm: "8 a 10 mm perimetrales",
    notes: "Incluye base aislante XPS/foam con barrera de vapor, rodapié de 2.40 m, adhesivo polímero MS y perfiles en puertas.",
    recommendedTools: [
      {
        name: "Wolfcraft VLC 800 — Guillotina sin polvo",
        reason: "Cortes rectos y en ángulo sin ruido ni serrín en pisos habitados",
        queryES: "Wolfcraft VLC 800 cortador laminado vinilo",
        queryUS: "Wolfcraft VLC 800 laminate vinyl cutter",
        slug: "wolfcraft-vlc-800",
      },
      {
        name: "Wolfcraft 6945000 — Set Profesional de Instalación",
        reason: "Barra tiradora, taco de impacto, cuñas y falsa escuadra",
        queryES: "Wolfcraft 6945000 kit instalacion laminado",
        queryUS: "Roberts 10-55 laminate flooring installation kit",
        slug: "wolfcraft-6945000",
      },
      {
        name: "Arbiton Secura Extra Aquastop Smart 5 mm",
        reason: "Base XPS niveladora con barrera antihumedad integrada",
        queryES: "Arbiton Secura Extra Aquastop Smart 5mm",
        queryUS: "QuietWalk Plus laminate flooring underlayment",
        slug: "arbiton-secura-extra-aquastop-smart-5mm",
      },
    ],
  },
  spc: {
    id: "spc",
    label: "Vinílico Rígido SPC Clic (Impermeable)",
    shortLabel: "Vinílico SPC",
    plankLengthMm: 1220,
    plankWidthMm: 180,
    boxCoverageM2: 2.196,
    planksPerBox: 10,
    defaultPriceM2: 26.0,
    underlayPriceM2: 3.4,
    skirtingPriceM: 5.5,
    needsUnderlay: true,
    needsSkirting: true,
    isOutdoorJoist: false,
    isOutdoorClickTile: false,
    expansionGapMm: "5 a 6 mm perimetrales",
    notes: "Si tu SPC ya trae manta IXPE pegada al dorso, marca '0' en base aislante. Si no la trae, exige base densa >= 200-400 kPa de 1-1.5 mm.",
    recommendedTools: [
      {
        name: "Arbiton Multiprotec Vinyl Click 1.5 mm",
        reason: "Alta resistencia a la compresión para evitar rotura del clic SPC",
        queryES: "Arbiton Multiprotec Vinyl Click base aislante SPC",
        queryUS: "QuietWalk LV luxury vinyl underlayment",
        slug: "arbiton-multiprotec-vinyl-click-1-5mm",
      },
      {
        name: "Wolfcraft VLC 800 — Cortador Laminado y Vinilo",
        reason: "Corta núcleo rígido SPC de hasta 6 mm sin astillar el clic",
        queryES: "Wolfcraft VLC 800 cortador vinilo laminado",
        queryUS: "Mantistol TC330 vinyl plank cutter",
        slug: "wolfcraft-vlc-800",
      },
      {
        name: "Pattex SP101 Polímero MS Blanco",
        reason: "Adhesivo impermeable elástico ideal para zócalos de PVC en baños y cocinas",
        queryES: "Pattex SP101 polimero MS blanco",
        queryUS: "Sikaflex construction adhesive moisture resistant",
        slug: "pattex-sp101-polimero-ms",
      },
    ],
  },
  autoadhesivo: {
    id: "autoadhesivo",
    label: "Losetas / Lamas Vinílicas Autoadhesivas",
    shortLabel: "Vinilo Adhesivo",
    plankLengthMm: 914,
    plankWidthMm: 152,
    boxCoverageM2: 2.5,
    planksPerBox: 18,
    defaultPriceM2: 14.5,
    underlayPriceM2: 0,
    skirtingPriceM: 3.8,
    needsUnderlay: false,
    needsSkirting: true,
    isOutdoorJoist: false,
    isOutdoorClickTile: false,
    expansionGapMm: "2 a 3 mm contra pared",
    notes: "No requiere manta aislante debajo, pero la solera debe estar 100% lisa, desengrasada y sin juntas profundas marcadas.",
    recommendedTools: [
      {
        name: "Gerflor Senso Self-Adhesive — Lamas Vinílicas",
        reason: "Referencia europea en losetas autoadhesivas de alta adherencia",
        queryES: "Gerflor Senso suelo vinilico autoadhesivo",
        queryUS: "FloorPops peel and stick vinyl floor tiles",
        slug: "gerflor-senso-self-adhesive",
      },
      {
        name: "Roberts 10-952 — Rodillo Extensible de Presión",
        reason: "Elimina bolsas de aire y activa el adhesivo sensible a la presión",
        queryES: "rodillo presion suelo vinilico autoadhesivo",
        queryUS: "Roberts 10-952 extendable floor roller",
        slug: "roberts-10-952-rodillo-vinilo",
      },
      {
        name: "SikaLevel-01 Primer — Imprimación Adherente",
        reason: "Mejora drásticamente el agarre en terrazo o cemento poroso",
        queryES: "Sika imprimacion adherente suelo solera",
        queryUS: "Sika Level primer subfloor",
        slug: "sika-primer-soleras",
      },
    ],
  },
  parquet: {
    id: "parquet",
    label: "Parquet Multicapa / Espiga Madera Natural",
    shortLabel: "Parquet Madera",
    plankLengthMm: 640,
    plankWidthMm: 128,
    boxCoverageM2: 1.64,
    planksPerBox: 20,
    defaultPriceM2: 46.0,
    underlayPriceM2: 4.5,
    skirtingPriceM: 6.5,
    needsUnderlay: true,
    needsSkirting: true,
    isOutdoorJoist: false,
    isOutdoorClickTile: false,
    expansionGapMm: "10 a 12 mm perimetrales",
    notes: "Controla siempre la humedad de la solera (< 2% CM) y aclimata las cajas cerradas 48–72 h en el ambiente antes de abrirlas.",
    recommendedTools: [
      {
        name: "Bosch UniversalHumid — Medidor de Humedad",
        reason: "Semáforo LED calibrado para verificar humedad en madera antes de colocar",
        queryES: "Bosch UniversalHumid medidor humedad madera",
        queryUS: "Klein Tools ET140 pinless moisture meter",
        slug: "bosch-universalhumid",
      },
      {
        name: "Bona Spray Mop para Parquet",
        reason: "Limpieza pH neutro diaria sin residuos ni hinchamiento de juntas",
        queryES: "Bona Spray Mop parquet madera",
        queryUS: "Bona Hardwood Floor Spray Mop",
        slug: "bona-spray-mop-parquet",
      },
      {
        name: "Bosch GOP 18V-28 — Multiherramienta Oscilante",
        reason: "Rebaje exacto a ras de jambas y marcos de puertas",
        queryES: "Bosch GOP 18V-28 multiherramienta oscilante",
        queryUS: "DeWalt DCS355 oscillating multi-tool",
        slug: "bosch-gop-18v-28",
      },
    ],
  },
  "wpc-deck": {
    id: "wpc-deck",
    label: "Tarima Exterior Composite WPC (con Rastreles)",
    shortLabel: "Deck WPC",
    plankLengthMm: 2200,
    plankWidthMm: 146,
    boxCoverageM2: 1.93,
    planksPerBox: 6,
    defaultPriceM2: 52.0,
    underlayPriceM2: 0,
    skirtingPriceM: 0,
    needsUnderlay: false,
    needsSkirting: false,
    isOutdoorJoist: true,
    isOutdoorClickTile: false,
    expansionGapMm: "5 a 7 mm en testas y perímetro",
    notes: "Calcula automáticamente rastreles separados cada 35 cm (~3.2 m/m²), grapas ocultas inox (~22 uds/m²) y plots regulables (~6 uds/m²).",
    recommendedTools: [
      {
        name: "Jouplast — Plots Regulables para Rastreles",
        reason: "Nivelación perfecta en terrazas sin perforar la tela asfáltica",
        queryES: "Jouplast plots regulables rastrel tarima exterior",
        queryUS: "adjustable deck support pedestals",
        slug: "jouplast-plots-regulables-tarima-exterior",
      },
      {
        name: "SPAX-D Acero Inoxidable A2 — Tornillos Deck",
        reason: "Cabeza cilíndrica y doble rosca anticorrosión para exteriores",
        queryES: "SPAX-D tornillos acero inoxidable A2 tarima exterior",
        queryUS: "CAMO Marksman Pro hidden deck fastener system",
        slug: "spax-d-tornillos-inox-tarima-exterior",
      },
      {
        name: "Xylazel Aceite de Teca con Filtro UV",
        reason: "Protección solar y nutrición anual si optas por madera tropical",
        queryES: "Xylazel aceite de teca exterior UV",
        queryUS: "Bona Decking Oil exterior wood sealer",
        slug: "xylazel-aceite-de-teca-exterior",
      },
    ],
  },
  "baldosas-30x30": {
    id: "baldosas-30x30",
    label: "Baldosas Exterior Clic 30×30 cm (WPC / Acacia)",
    shortLabel: "Baldosas 30×30",
    plankLengthMm: 300,
    plankWidthMm: 300,
    boxCoverageM2: 1.0,
    planksPerBox: 11,
    defaultPriceM2: 29.0,
    underlayPriceM2: 0,
    skirtingPriceM: 0,
    needsUnderlay: false,
    needsSkirting: false,
    isOutdoorJoist: false,
    isOutdoorClickTile: true,
    expansionGapMm: "5 mm contra muros de balcón",
    notes: "Formato puzle sin obras: 11 baldosas de 30×30 cm cubren 1 m² exacto con base drenante incorporada.",
    recommendedTools: [
      {
        name: "Casaria Baldosas Exterior WPC 30×30 Clic",
        reason: "Pack de 11 uds (1 m²) resistente a lluvia, UV y cero mantenimiento",
        queryES: "Casaria baldosas exterior WPC 30x30 clic",
        queryUS: "interlocking composite WPC deck tiles 12x12",
        slug: "casaria-baldosas-exterior-wpc-30x30",
      },
      {
        name: "Deuba Baldosas Madera de Acacia FSC 30×30",
        reason: "Estética cálida natural en mosaico con drenaje rápido para balcones",
        queryES: "Deuba baldosas madera acacia 30x30 exterior",
        queryUS: "Yaheetech 27 pack acacia wood interlocking deck tiles",
        slug: "deuba-baldosas-madera-acacia-30x30",
      },
      {
        name: "Hojas Bosch T101BR — Corte Limpio Caladora",
        reason: "Para recortar esquinas y columnas alrededor de barandillas",
        queryES: "Bosch T101BR hojas sierra calar madera laminado",
        queryUS: "Bosch T101BR reverse tooth jigsaw blades",
        slug: "hojas-bosch-t101br-clean-for-wood",
      },
    ],
  },
};

const PATTERN_WASTE: Record<PatternId, { label: string; pct: number; hint: string }> = {
  recto: { label: "Recto longitudinal", pct: 7, hint: "Estándar más eficiente (+7% merma)" },
  diagonal: { label: "Diagonal a 45°", pct: 12, hint: "Más recortes triangulares (+12%)" },
  espiga: { label: "Espiga / Chevron", pct: 15, hint: "Requiere lamas A/B y arranques (+15%)" },
};

export default function FlooringCalculator({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const [system, setSystem] = useState<FloorSystemId>("laminado");
  const [zones, setZones] = useState<RoomZone[]>([
    { id: "z1", name: "Salón / Estancia principal", lengthM: 5.5, widthM: 4.2, doors: 2 },
  ]);
  const [deductAreaM2, setDeductAreaM2] = useState<number>(0);
  const [pattern, setPattern] = useState<PatternId>("recto");
  const [irregularWalls, setIrregularWalls] = useState<boolean>(false);
  const [boxCoverageM2, setBoxCoverageM2] = useState<number>(FLOOR_PRESETS.laminado.boxCoverageM2);
  const [planksPerBox, setPlanksPerBox] = useState<number>(FLOOR_PRESETS.laminado.planksPerBox);
  const [alreadyHasIxpe, setAlreadyHasIxpe] = useState<boolean>(false);

  const [currency, setCurrency] = useState<"EUR" | "USD">("EUR");
  const [floorPriceM2, setFloorPriceM2] = useState<number>(FLOOR_PRESETS.laminado.defaultPriceM2);
  const [underlayPriceM2, setUnderlayPriceM2] = useState<number>(FLOOR_PRESETS.laminado.underlayPriceM2);
  const [skirtingPriceM, setSkirtingPriceM] = useState<number>(FLOOR_PRESETS.laminado.skirtingPriceM);
  const [includeInstallerLabor, setIncludeInstallerLabor] = useState<boolean>(false);
  const [laborPriceM2, setLaborPriceM2] = useState<number>(15);

  const preset = FLOOR_PRESETS[system];
  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const handleSelectSystem = (next: FloorSystemId) => {
    const p = FLOOR_PRESETS[next];
    setSystem(next);
    setBoxCoverageM2(p.boxCoverageM2);
    setPlanksPerBox(p.planksPerBox);
    setFloorPriceM2(p.defaultPriceM2);
    setUnderlayPriceM2(p.underlayPriceM2);
    setSkirtingPriceM(p.skirtingPriceM);
    if (next === "parquet") setPattern("espiga");
    else if (next === "wpc-deck" || next === "baldosas-30x30") setPattern("recto");
  };

  const addZone = () => {
    setZones((prev) => [
      ...prev,
      {
        id: `z-${Date.now()}`,
        name: `Habitación / Tramo ${prev.length + 1}`,
        lengthM: 3.4,
        widthM: 3.0,
        doors: 1,
      },
    ]);
  };

  const updateZone = (id: string, patch: Partial<RoomZone>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  };

  const removeZone = (id: string) => {
    setZones((prev) => (prev.length > 1 ? prev.filter((z) => z.id !== id) : prev));
  };

  const result = useMemo(() => {
    const grossArea = zones.reduce(
      (acc, z) => acc + Math.max(0, z.lengthM) * Math.max(0, z.widthM),
      0
    );
    const netArea = Math.max(0.5, grossArea - Math.max(0, deductAreaM2));
    const totalDoors = zones.reduce((acc, z) => acc + Math.max(0, Math.round(z.doors)), 0);
    const rawPerimeter = zones.reduce(
      (acc, z) => acc + 2 * (Math.max(0, z.lengthM) + Math.max(0, z.widthM)),
      0
    );

    const wastePct = PATTERN_WASTE[pattern].pct + (irregularWalls ? 3 : 0);
    const totalAreaWithWaste = netArea * (1 + wastePct / 100);

    const safeBoxCov = Math.max(0.25, boxCoverageM2);
    const safePlanksBox = Math.max(1, Math.round(planksPerBox));
    const boxesNeeded = Math.ceil(totalAreaWithWaste / safeBoxCov);
    const purchasedM2 = boxesNeeded * safeBoxCov;
    const totalPlanks = boxesNeeded * safePlanksBox;
    const spareM2 = Math.max(0, purchasedM2 - netArea);

    // Skirting / Zócalo calculation (subtract 0.82 m per door + 8% miter cut waste)
    const effectivePerimeter = Math.max(0, rawPerimeter - totalDoors * 0.82);
    const skirtingMeters = preset.needsSkirting ? effectivePerimeter * 1.08 : 0;
    const skirtingStrips240 = preset.needsSkirting ? Math.ceil(skirtingMeters / 2.4) : 0;
    const msAdhesiveCartridges = preset.needsSkirting ? Math.max(1, Math.ceil(skirtingMeters / 11)) : 0;

    // Underlayment & Vapor Barrier Tape
    const needsUnderlayNow = preset.needsUnderlay && !(system === "spc" && alreadyHasIxpe);
    const underlayM2 = needsUnderlayNow ? Math.ceil(netArea * 1.05) : 0;
    const underlayRolls15m2 = needsUnderlayNow ? Math.ceil(underlayM2 / 15) : 0;
    const vaporTapeRolls = needsUnderlayNow ? Math.max(1, Math.ceil(underlayM2 / 25)) : 0;
    const transitionProfiles = preset.needsSkirting ? Math.max(totalDoors, zones.length - 1) : 0;

    // Outdoor WPC Joist System
    const joistLinearM = preset.isOutdoorJoist ? Math.ceil(netArea * 3.2) : 0;
    const hiddenClipsCount = preset.isOutdoorJoist ? Math.ceil(netArea * 22) : 0;
    const adjustablePlots = preset.isOutdoorJoist ? Math.ceil(netArea * 6) : 0;

    // Budget breakdown
    const costFloor = purchasedM2 * Math.max(0, floorPriceM2);
    const costUnderlay = needsUnderlayNow ? underlayM2 * Math.max(0, underlayPriceM2) : 0;
    const costSkirting = preset.needsSkirting ? skirtingStrips240 * 2.4 * Math.max(0, skirtingPriceM) : 0;
    const costConsumables = preset.isOutdoorJoist
      ? joistLinearM * 6.5 + (hiddenClipsCount / 100) * 28 + adjustablePlots * 3.2
      : preset.needsSkirting
        ? msAdhesiveCartridges * 9.5 + transitionProfiles * 14 + vaporTapeRolls * 11
        : 0;
    const costLabor = includeInstallerLabor ? netArea * Math.max(0, laborPriceM2) : 0;
    const totalBudget = costFloor + costUnderlay + costSkirting + costConsumables + costLabor;

    return {
      netArea,
      wastePct,
      totalAreaWithWaste,
      boxesNeeded,
      purchasedM2,
      totalPlanks,
      spareM2,
      skirtingMeters,
      skirtingStrips240,
      msAdhesiveCartridges,
      needsUnderlayNow,
      underlayM2,
      underlayRolls15m2,
      vaporTapeRolls,
      transitionProfiles,
      joistLinearM,
      hiddenClipsCount,
      adjustablePlots,
      costFloor,
      costUnderlay,
      costSkirting,
      costConsumables,
      costLabor,
      totalBudget,
    };
  }, [
    zones,
    deductAreaM2,
    pattern,
    irregularWalls,
    boxCoverageM2,
    planksPerBox,
    preset,
    system,
    alreadyHasIxpe,
    floorPriceM2,
    underlayPriceM2,
    skirtingPriceM,
    includeInstallerLabor,
    laborPriceM2,
  ]);

  const sym = currency === "EUR" ? "€" : "$";
  const fmtMoney = (v: number) =>
    currency === "EUR" ? `${v.toFixed(0)} €` : `$${v.toFixed(0)} USD`;

  return (
    <section
      id="calculadora"
      className="relative z-10 scroll-mt-24 border-y border-[#100d0c]/12 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Calculadora Profesional Gratuita · Tablas, Cajas, Zócalos y Presupuesto
          </span>
          <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
            Calcula tu tarima al milímetro.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#100d0c]/82">
            Introduce las medidas de tus ambientes, elige el tipo de piso y el patrón de colocación
            (recto, diagonal o espiga) para obtener el número exacto de <strong>tablas</strong>,{" "}
            <strong>paquetes cerrados</strong>, <strong>metros de zócalo/rodapié</strong>,{" "}
            <strong>base aislante o rastreles</strong> y el <strong>presupuesto total</strong> con
            desperdicios incluidos.
          </p>
        </div>

        {/* Floor Type Selector */}
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {(Object.values(FLOOR_PRESETS) as FloorPreset[]).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectSystem(p.id)}
              className={`rounded-2xl border px-3.5 py-3 text-left text-xs font-black transition-all ${
                system === p.id
                  ? "border-[#c8101a] bg-[#100d0c] text-white shadow-md"
                  : "border-[#100d0c]/14 bg-white text-[#100d0c] hover:border-[#c8101a]/60"
              }`}
            >
              <span className="block">{p.shortLabel}</span>
              <span
                className={`mt-1 block font-mono text-[10px] font-semibold ${
                  system === p.id ? "text-[#ece0d8]/75" : "text-[#100d0c]/55"
                }`}
              >
                {p.boxCoverageM2} m²/caja
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* LEFT: Inputs */}
          <div className="space-y-6 lg:col-span-7">
            {/* Rooms / Multi-zone Geometry */}
            <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                    1. Dimensiones del ambiente (metros)
                  </p>
                  <p className="text-xs text-[#100d0c]/65">
                    Añade varias habitaciones o divide una estancia en L en dos rectángulos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addZone}
                  className="rounded-full bg-[#100d0c] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#c8101a]"
                >
                  + Añadir estancia
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {zones.map((z, idx) => (
                  <div
                    key={z.id}
                    className="grid items-end gap-3 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-4">
                      <label className="block font-mono text-[10px] font-bold uppercase text-[#100d0c]/65">
                        Zona {idx + 1}
                      </label>
                      <input
                        type="text"
                        value={z.name}
                        onChange={(e) => updateZone(z.id, { name: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-white px-3 py-2 text-sm font-bold text-[#100d0c]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block font-mono text-[10px] font-bold uppercase text-[#100d0c]/65">
                        Largo (m)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        value={z.lengthM}
                        onChange={(e) =>
                          updateZone(z.id, { lengthM: Math.max(0, Number(e.target.value)) })
                        }
                        className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-white px-3 py-2 font-mono text-sm font-bold text-[#100d0c]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block font-mono text-[10px] font-bold uppercase text-[#100d0c]/65">
                        Ancho (m)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        value={z.widthM}
                        onChange={(e) =>
                          updateZone(z.id, { widthM: Math.max(0, Number(e.target.value)) })
                        }
                        className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-white px-3 py-2 font-mono text-sm font-bold text-[#100d0c]"
                      />
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <div className="flex-1">
                        <label className="block font-mono text-[10px] font-bold uppercase text-[#100d0c]/65">
                          Puertas
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="12"
                          value={z.doors}
                          onChange={(e) =>
                            updateZone(z.id, { doors: Math.max(0, Number(e.target.value)) })
                          }
                          className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-white px-2.5 py-2 font-mono text-sm font-bold text-[#100d0c]"
                        />
                      </div>
                      {zones.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeZone(z.id)}
                          aria-label="Eliminar estancia"
                          className="mt-5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c8101a]/10 text-xs font-black text-[#c8101a] hover:bg-[#c8101a] hover:text-white"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#100d0c]/65">
                    Descontar isla/armario (m²)
                  </label>
                  <input
                    type="number"
                    step="0.2"
                    min="0"
                    value={deductAreaM2}
                    onChange={(e) => setDeductAreaM2(Math.max(0, Number(e.target.value)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#100d0c]/65">
                    Rendimiento caja (m²)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.5"
                    value={boxCoverageM2}
                    onChange={(e) => setBoxCoverageM2(Math.max(0.25, Number(e.target.value)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#100d0c]/65">
                    Tablas por caja
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={planksPerBox}
                    onChange={(e) => setPlanksPerBox(Math.max(1, Number(e.target.value)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Pattern, Waste & Specs */}
            <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                2. Patrón de instalación y desperdicio (merma)
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {(Object.entries(PATTERN_WASTE) as [PatternId, { label: string; pct: number; hint: string }][]).map(
                  ([key, val]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPattern(key)}
                      className={`rounded-2xl border p-3.5 text-left transition-colors ${
                        pattern === key
                          ? "border-[#c8101a] bg-[#c8101a]/10 text-[#100d0c]"
                          : "border-[#100d0c]/12 bg-[#faf5f2] text-[#100d0c]/80 hover:border-[#c8101a]/40"
                      }`}
                    >
                      <span className="block text-sm font-black">{val.label}</span>
                      <span className="mt-0.5 block font-mono text-xs font-bold text-[#c8101a]">
                        +{val.pct}% desperdicio
                      </span>
                      <span className="mt-1 block text-[11px] text-[#100d0c]/65">{val.hint}</span>
                    </button>
                  )
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-5 text-sm">
                <label className="inline-flex cursor-pointer items-center gap-2 font-bold text-[#100d0c]/85">
                  <input
                    type="checkbox"
                    checked={irregularWalls}
                    onChange={(e) => setIrregularWalls(e.target.checked)}
                    className="h-4 w-4 accent-[#c8101a]"
                  />
                  Paredes torcidas, columnas o pasillo estrecho (+3% extra)
                </label>

                {system === "spc" && (
                  <label className="inline-flex cursor-pointer items-center gap-2 font-bold text-[#0a2a9c]">
                    <input
                      type="checkbox"
                      checked={alreadyHasIxpe}
                      onChange={(e) => setAlreadyHasIxpe(e.target.checked)}
                      className="h-4 w-4 accent-[#0a2a9c]"
                    />
                    Mi SPC ya trae manta IXPE pegada (no añadir doble base)
                  </label>
                )}
              </div>
            </div>

            {/* Budget Inputs */}
            <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  3. Precios orientativos para presupuesto ({sym})
                </p>
                <div className="inline-flex rounded-full border border-[#100d0c]/15 bg-[#faf5f2] p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setCurrency("EUR")}
                    className={`rounded-full px-3 py-1 ${
                      currency === "EUR" ? "bg-[#100d0c] text-white" : "text-[#100d0c]/70"
                    }`}
                  >
                    € EUR
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`rounded-full px-3 py-1 ${
                      currency === "USD" ? "bg-[#100d0c] text-white" : "text-[#100d0c]/70"
                    }`}
                  >
                    $ USD
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#100d0c]/65">
                    Suelo ({sym}/m²)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={floorPriceM2}
                    onChange={(e) => setFloorPriceM2(Math.max(0, Number(e.target.value)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
                {preset.needsUnderlay && (
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#100d0c]/65">
                      Base aislante ({sym}/m²)
                    </label>
                    <input
                      type="number"
                      step="0.2"
                      min="0"
                      value={underlayPriceM2}
                      onChange={(e) => setUnderlayPriceM2(Math.max(0, Number(e.target.value)))}
                      className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 font-mono text-sm font-bold"
                    />
                  </div>
                )}
                {preset.needsSkirting && (
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#100d0c]/65">
                      Zócalo/rodapié ({sym}/m)
                    </label>
                    <input
                      type="number"
                      step="0.2"
                      min="0"
                      value={skirtingPriceM}
                      onChange={(e) => setSkirtingPriceM(Math.max(0, Number(e.target.value)))}
                      className="mt-1 w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 font-mono text-sm font-bold"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#100d0c]/10 pt-4 text-sm">
                <label className="inline-flex cursor-pointer items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={includeInstallerLabor}
                    onChange={(e) => setIncludeInstallerLabor(e.target.checked)}
                    className="h-4 w-4 accent-[#c8101a]"
                  />
                  Sumar mano de obra profesional (desmarcado = ahorro bricolaje DIY)
                </label>
                {includeInstallerLabor && (
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono text-xs text-[#100d0c]/70">Tarifa ({sym}/m²):</span>
                    <input
                      type="number"
                      min="0"
                      value={laborPriceM2}
                      onChange={(e) => setLaborPriceM2(Math.max(0, Number(e.target.value)))}
                      className="w-20 rounded-lg border border-[#100d0c]/15 bg-[#faf5f2] px-2 py-1 font-mono text-sm font-bold"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Live Results Dashboard */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-6 text-[#ece0d8] shadow-2xl sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[10px] font-bold uppercase text-white">
                  Lista de Compra Exacta
                </span>
                <span className="font-mono text-xs text-[#ece0d8]/70">
                  Merma aplicada: +{result.wastePct}%
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/65">
                    Cajas / Paquetes
                  </p>
                  <p className="mt-1 text-4xl font-black text-white">{result.boxesNeeded}</p>
                  <p className="mt-1 font-mono text-[11px] text-[#ece0d8]/70">
                    {result.purchasedM2.toFixed(2)} m² comprados
                  </p>
                </div>
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/65">
                    {preset.isOutdoorClickTile ? "Baldosas 30×30" : "Tablas / Lamas"}
                  </p>
                  <p className="mt-1 text-4xl font-black text-[#ff9da2]">{result.totalPlanks}</p>
                  <p className="mt-1 font-mono text-[11px] text-[#ece0d8]/70">
                    Área neta: {result.netArea.toFixed(2)} m²
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-2.5 divide-y divide-white/10 text-sm">
                <div className="flex justify-between pt-2">
                  <dt className="text-[#ece0d8]/75">Reserva para recortes / repuesto</dt>
                  <dd className="font-mono font-bold text-white">+{result.spareM2.toFixed(2)} m²</dd>
                </div>
                <div className="flex justify-between pt-2">
                  <dt className="text-[#ece0d8]/75">Junta de dilatación obligatoria</dt>
                  <dd className="font-mono font-bold text-white">{preset.expansionGapMm}</dd>
                </div>

                {preset.needsSkirting && (
                  <>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Zócalo / Rodapié (+8% ingletes)</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.skirtingMeters.toFixed(1)} m ({result.skirtingStrips240} tiras 2.4m)
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Adhesivo Polímero MS (cartuchos)</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.msAdhesiveCartridges} cartuchos 290 ml
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Perfiles de transición / puerta</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.transitionProfiles} perfiles
                      </dd>
                    </div>
                  </>
                )}

                {result.needsUnderlayNow && (
                  <>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Base aislante recomendada</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.underlayM2} m² ({result.underlayRolls15m2} rollos/packs)
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Cinta aluminio barrera vapor</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.vaporTapeRolls} rollo(s)
                      </dd>
                    </div>
                  </>
                )}

                {preset.isOutdoorJoist && (
                  <>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Rastreles (separación 35 cm)</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.joistLinearM} metros lineales
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Grapas ocultas + tornillos inox</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.hiddenClipsCount} unidades
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2">
                      <dt className="text-[#ece0d8]/75">Plots regulables sobre cubierta</dt>
                      <dd className="font-mono font-bold text-white">
                        {result.adjustablePlots} pedestales
                      </dd>
                    </div>
                  </>
                )}
              </dl>

              {/* Total Budget Box */}
              <div className="mt-6 rounded-2xl border border-[#c8101a]/45 bg-[#c8101a]/15 p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase text-[#ffb8bc]">
                    Presupuesto Total Estimado
                  </span>
                  <span className="text-3xl font-black text-white">
                    {fmtMoney(result.totalBudget)}
                  </span>
                </div>
                <p className="mt-2 font-mono text-[11px] text-[#ece0d8]/80">
                  Piso: {fmtMoney(result.costFloor)}
                  {result.costUnderlay > 0 ? ` · Base: ${fmtMoney(result.costUnderlay)}` : ""}
                  {result.costSkirting > 0 ? ` · Zócalos: ${fmtMoney(result.costSkirting)}` : ""}
                  {result.costConsumables > 0 ? ` · Complementos: ${fmtMoney(result.costConsumables)}` : ""}
                  {result.costLabor > 0 ? ` · Mano obra: ${fmtMoney(result.costLabor)}` : ""}
                </p>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#ece0d8]/70">{preset.notes}</p>

              <button
                type="button"
                onClick={() =>
                  openMiTarimaChat(
                    `Voy a instalar ${result.netArea.toFixed(1)} m² de ${preset.label} (patrón ${pattern}, ${result.boxesNeeded} cajas). ¿Qué base aislante y herramientas exactas me recomiendas?`
                  )
                }
                className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-black text-[#100d0c] transition-colors hover:bg-[#ece0d8]"
              >
                Preguntar al Asesor IA con mis medidas →
              </button>
            </div>
          </div>
        </div>

        {/* Contextual Amazon Tools for the Selected Floor System */}
        <div className="mt-10 rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Kit Recomendado en Amazon para {preset.shortLabel}
              </p>
              <h3 className="mt-1 text-2xl font-black tracking-tight text-[#100d0c]">
                Herramientas y materiales complementarios clave
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#100d0c]/60">
              Enlaces geolocalizados ES (charlielingan-21) / US (charlielingan-20)
            </span>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {preset.recommendedTools.map((tool) => (
              <div
                key={tool.name}
                className="flex flex-col justify-between rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-5"
              >
                <div>
                  <h4 className="text-base font-black text-[#100d0c]">{tool.name}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#100d0c]/75">{tool.reason}</p>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <AmazonButton
                    queryES={tool.queryES}
                    queryUS={tool.queryUS}
                    label="Ver en Amazon"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />
                  {pubSet.has(tool.slug) && (
                    <Link
                      href={`/${tool.slug}/`}
                      className="text-center text-xs font-black text-[#0a2a9c] underline hover:text-[#c8101a]"
                    >
                      Leer análisis técnico completo →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

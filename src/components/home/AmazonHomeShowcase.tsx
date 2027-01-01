"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  formatAmazonFetchedAt,
  type AmazonBundleResponse,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface ShowcaseItem {
  id: string;
  name: string;
  badge: string;
  category: string;
  summary: string;
  specs: string[];
  queryES: string;
  queryUS: string;
  articleSlug: string;
  fallbackImage: string;
  fallbackAlt: string;
}

const SHOWCASE_PRODUCTS: ShowcaseItem[] = [
  {
    id: "wolfcraft-vlc-800",
    name: "Wolfcraft VLC 800 (Ref. 6939000)",
    badge: "Top Guillotina Sin Polvo",
    category: "Herramientas de Corte",
    summary:
      "Corta suelo laminado hasta 11 mm y vinílico rígido SPC hasta 6 mm sin ruido ni serrín en pisos habitados.",
    specs: ["Ancho 465 mm", "Laminado + SPC", "Cuchilla antiadherente"],
    queryES: "Wolfcraft VLC 800 6939000 cortador laminado vinilo",
    queryUS: "Wolfcraft VLC 800 vinyl laminate cutter",
    articleSlug: "wolfcraft-vlc-800",
    fallbackImage: "/images/articles/wolfcraft-vlc-800.webp",
    fallbackAlt: "Guillotina manual Wolfcraft VLC 800 para tarima laminada y vinilo SPC",
  },
  {
    id: "arbiton-secura-extra-5mm",
    name: "Arbiton Secura Extra Aquastop Smart 5 mm",
    badge: "Base XPS 3 en 1",
    category: "Bases Aislantes",
    summary:
      "Aislante térmico XPS de 5 mm en acordeón con barrera de vapor Aquastop y cinta adhesiva integrada para tarima laminada.",
    specs: ["5,5 m² / pack", "21 dB impacto", "Nivela hasta 3 mm"],
    queryES: "Arbiton Secura Extra Aquastop Smart 5 mm",
    queryUS: "Arbiton Secura Extra 5mm XPS underlayment",
    articleSlug: "arbiton-secura-extra-aquastop-smart-5mm",
    fallbackImage: "/images/articles/arbiton-secura-extra-aquastop-smart-5mm.webp",
    fallbackAlt: "Base aislante plegable Arbiton Secura Extra Aquastop Smart 5 mm",
  },
  {
    id: "bona-spray-mop-parquet",
    name: "Bona Spray Mop para Parquet",
    badge: "Limpieza Segura pH Neutro",
    category: "Cuidado de Parquet",
    summary:
      "Mopa pulverizadora con niebla ultrafina de secado rápido sin cercos y gamuza de microfibra lavable para madera barnizada.",
    specs: ["Cabezal 40 cm", "Cartucho 850 ml", "Cero residuos"],
    queryES: "Bona Spray Mop Parquet madera",
    queryUS: "Bona Hardwood Floor Spray Mop",
    articleSlug: "bona-spray-mop-parquet",
    fallbackImage: "/images/articles/bona-spray-mop-parquet.webp",
    fallbackAlt: "Mopa pulverizadora Bona Spray Mop para parquet y tarima de madera",
  },
  {
    id: "casaria-wpc-30x30",
    name: "Casaria Baldosas Exterior WPC 30×30 Clic",
    badge: "Terraza Sin Obras",
    category: "Tarima Exterior",
    summary:
      "Losetas modulares de composite WPC con base drenante y sistema clic sin herramientas para balcones, patios y piscinas.",
    specs: ["Pack 11 uds (1 m²)", "Antideslizante UV", "Montaje clic"],
    queryES: "Casaria baldosas exterior WPC 30x30 clic",
    queryUS: "interlocking composite WPC deck tiles 12x12",
    articleSlug: "casaria-baldosas-exterior-wpc-30x30",
    fallbackImage: "/images/articles/casaria-baldosas-exterior-wpc-30x30.webp",
    fallbackAlt: "Baldosas de tarima exterior composite WPC 30x30 con sistema clic",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let active = true;
    fetchAmazonBundleES({
      searchQueries: SHOWCASE_PRODUCTS.map((p) => p.queryES),
    }).then((res) => {
      if (active) setBundle(res);
    });
    return () => {
      active = false;
    };
  }, [region]);

  const enriched = useMemo(() => {
    return SHOWCASE_PRODUCTS.map((item) => {
      const hits: AmazonLiveItem[] =
        region === "ES" && bundle?.live ? bundle.searches?.[item.queryES] || [] : [];
      const liveItem = hits[0] || null;
      const altInStock = hits.find(
        (h) => h.in_stock && !h.is_out_of_stock && h.asin !== liveItem?.asin
      );
      return {
        item,
        liveItem,
        altInStock: altInStock || null,
        isLiveES: Boolean(region === "ES" && bundle?.live && liveItem),
      };
    });
  }, [bundle, region]);

  const latestFetchedAt = useMemo(() => {
    const first = enriched.find((e) => e.isLiveES && e.liveItem?.price_display)?.liveItem
      ?.fetched_at;
    return formatAmazonFetchedAt(first);
  }, [enriched]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-b border-[#100d0c]/12 bg-white py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Estrella en Amazon · Imprescindibles de Reforma
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              4 favoritos de instaladores.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Herramientas, bases aislantes, tarima modular WPC y mantenimiento profesional
              seleccionados de nuestro catálogo editorial con enlace verificado a Amazon España y
              USA/Latam.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-[#f6eee9] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🌎 USA·Latam
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {enriched.map(({ item, liveItem, altInStock, isLiveES }) => {
            const liveImg = isLiveES
              ? liveItem?.image_large_url || liveItem?.image_medium_url || null
              : null;
            const useLiveImg = Boolean(liveImg && !failedImages[item.id]);
            const priceDisplay = isLiveES ? liveItem?.price_display || null : null;
            const listPrice = isLiveES ? liveItem?.list_price_display || null : null;
            const savingsPct = isLiveES ? liveItem?.savings_percentage ?? null : null;
            const isOos = Boolean(isLiveES && liveItem?.is_out_of_stock);
            const inStock = Boolean(isLiveES && liveItem?.in_stock && !isOos);

            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-[#faf5f2] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:bg-white hover:shadow-xl"
              >
                <div>
                  <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3">
                    {useLiveImg ? (
                      <img
                        src={liveImg!}
                        alt={liveItem?.title || item.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <img
                        src={item.fallbackImage}
                        alt={item.fallbackAlt}
                        loading="lazy"
                        className="h-full w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                      {item.badge}
                    </span>
                    {priceDisplay && inStock && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                    {isOos && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        Sin stock
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg font-black leading-snug text-[#100d0c]">
                    {item.name}
                  </h3>

                  {priceDisplay && (
                    <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-xl font-black text-[#100d0c]">
                        {priceDisplay}
                      </span>
                      {listPrice && listPrice !== priceDisplay && (
                        <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                          {listPrice}
                        </span>
                      )}
                      {typeof savingsPct === "number" && savingsPct > 0 && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                          -{savingsPct}%
                        </span>
                      )}
                    </div>
                  )}

                  {isOos && altInStock && (
                    <a
                      href={altInStock.detail_page_url || "#"}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mt-2.5 block rounded-xl border border-amber-400/60 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-900 hover:border-[#c8101a]"
                    >
                      Alternativa en stock: {altInStock.title?.slice(0, 48)}
                      {altInStock.price_display ? ` (${altInStock.price_display})` : ""} →
                    </a>
                  )}

                  <p className="mt-2.5 text-xs leading-relaxed text-[#100d0c]/75">
                    {item.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.specs.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-md border border-[#100d0c]/10 bg-white px-2 py-0.5 font-mono text-[10px] text-[#100d0c]/75"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#100d0c]/10 pt-4">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={liveItem?.asin}
                    liveUrl={isLiveES ? liveItem?.detail_page_url : null}
                    livePriceDisplay={priceDisplay}
                    isLiveES={isLiveES}
                    label="Ver en Amazon"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />
                  <Link
                    href={`/${item.articleSlug}/`}
                    className="block text-center text-xs font-bold text-[#0a2a9c] hover:text-[#c8101a]"
                  >
                    Leer análisis completo →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {latestFetchedAt && (
          <p className="mt-6 font-mono text-[11px] text-[#100d0c]/55">
            Precios y disponibilidad de Amazon.es actualizados el {latestFetchedAt} (sujetos a
            cambios). En calidad de Afiliado de Amazon, MiTarima.top obtiene ingresos por las
            compras adscritas que cumplen los requisitos aplicables.
          </p>
        )}
      </div>
    </section>
  );
}

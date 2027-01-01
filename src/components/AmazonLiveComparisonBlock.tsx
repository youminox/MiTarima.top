"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  fetchAmazonVariationsES,
  formatAmazonFetchedAt,
  type AmazonBundleResponse,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [primaryVariations, setPrimaryVariations] = useState<AmazonLiveVariation[]>([]);
  const [loading, setLoading] = useState(false);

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

  const asinsKey = useMemo(
    () =>
      products
        .map((p) => (p.asinES || "").trim().toUpperCase())
        .filter(Boolean)
        .join(","),
    [products]
  );

  const queriesKey = useMemo(
    () =>
      products
        .map((p) => (p.queryES || p.name || "").trim())
        .filter(Boolean)
        .join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let active = true;
    setLoading(true);

    const asins = asinsKey ? asinsKey.split(",") : [];
    const searchQueries = queriesKey ? queriesKey.split("||") : [];
    const initialVariationAsin = asins[0] || null;

    fetchAmazonBundleES({
      asins,
      searchQueries,
      variationAsin: initialVariationAsin,
    })
      .then(async (res) => {
        if (!active) return;
        setBundle(res);
        if (res.variations.length > 0) {
          setPrimaryVariations(res.variations);
        } else if (res.live) {
          const firstQuery = searchQueries[0];
          const firstResolvedAsin =
            asins[0] || (firstQuery ? res.searches[firstQuery]?.[0]?.asin : null);
          if (firstResolvedAsin && !initialVariationAsin) {
            const vRes = await fetchAmazonVariationsES(firstResolvedAsin);
            if (active && vRes.variations.length > 1) {
              setPrimaryVariations(vRes.variations);
            }
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [region, products.length, asinsKey, queriesKey]);

  const resolvedRows = useMemo(() => {
    return products.map((product, idx) => {
      const cleanAsin = (product.asinES || "").trim().toUpperCase();
      const query = (product.queryES || product.name || "").trim();
      const searchHits = bundle?.searches?.[query] || [];
      const liveItem: AmazonLiveItem | null =
        region === "ES" && bundle?.live
          ? (cleanAsin && bundle.items[cleanAsin]) || searchHits[0] || null
          : null;
      const alternatives = searchHits.filter(
        (hit) => hit.in_stock && !hit.is_out_of_stock && hit.asin !== liveItem?.asin
      );
      const variations = idx === 0 && liveItem ? primaryVariations : [];
      return {
        product,
        liveItem,
        alternatives,
        variations,
        isLiveES: Boolean(region === "ES" && bundle?.live && liveItem),
      };
    });
  }, [products, bundle, region, primaryVariations]);

  const anyLivePrice = useMemo(
    () => resolvedRows.some((r) => r.isLiveES && Boolean(r.liveItem?.price_display)),
    [resolvedRows]
  );

  const latestFetchedAt = useMemo(() => {
    const first = resolvedRows.find((r) => r.isLiveES && r.liveItem?.fetched_at)?.liveItem
      ?.fetched_at;
    return anyLivePrice ? formatAmazonFetchedAt(first) : null;
  }, [resolvedRows, anyLivePrice]);

  return (
    <section id="modelos-analizados" className="scroll-mt-28 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          {anyLivePrice && (
            <p className="font-mono text-[11px] font-bold text-emerald-800">
              ✓ Precios y disponibilidad de Amazon España actualizados en tiempo real
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-white p-1 text-[11px] font-bold shadow-xs">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🇪🇸 ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🌎 US·LATAM
            </button>
          </div>

          {products.length > 1 && (
            <div
              role="tablist"
              aria-label="Modo de visualización de productos"
              className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8] p-1 text-xs font-bold"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  viewMode === "cards"
                    ? "bg-[#c8101a] text-white shadow-xs"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  viewMode === "table"
                    ? "bg-[#c8101a] text-white shadow-xs"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}
        </div>
      </div>

      {viewMode === "cards" || products.length <= 1 ? (
        <div className="space-y-6">
          {resolvedRows.map(({ product, liveItem, isLiveES, alternatives, variations }, idx) => (
            <AmazonProductCard
              key={`${product.name}-${idx}`}
              product={product}
              index={idx}
              liveItem={liveItem}
              isLiveES={isLiveES}
              alternatives={alternatives}
              variations={variations}
              loadingLive={loading}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[1.75rem] border border-[#100d0c]/12 bg-white shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  Especificación clave
                </th>
                {anyLivePrice && (
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                    Amazon.es
                  </th>
                )}
                <th className="px-4 py-3.5 text-right font-mono text-xs font-bold uppercase">
                  Oferta
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {resolvedRows.map(({ product, liveItem, isLiveES }, idx) => {
                const imgUrl = isLiveES
                  ? liveItem?.image_medium_url || liveItem?.image_large_url || null
                  : null;
                const priceDisplay = isLiveES ? liveItem?.price_display || null : null;
                const listPrice = isLiveES ? liveItem?.list_price_display || null : null;
                const savingsPct = isLiveES ? liveItem?.savings_percentage ?? null : null;
                const isOos = Boolean(isLiveES && liveItem?.is_out_of_stock);
                const inStock = Boolean(isLiveES && liveItem?.in_stock && !isOos);

                return (
                  <tr key={`${product.name}-${idx}`} className="align-middle hover:bg-[#faf5f2]">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {imgUrl && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={imgUrl}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-[#100d0c]/55">
                              #{idx + 1}
                            </span>
                            {product.badge && (
                              <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 text-[10px] font-bold text-[#c8101a]">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 font-black text-[#100d0c]">{product.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs leading-relaxed text-[#100d0c]/80">
                      {product.bestFor}
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#100d0c]/80">
                      {product.keySpecs?.[0] || "—"}
                    </td>
                    {anyLivePrice && (
                      <td className="px-4 py-4">
                        {priceDisplay ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <span className="font-mono text-base font-black text-[#100d0c]">
                                {priceDisplay}
                              </span>
                              {listPrice && listPrice !== priceDisplay && (
                                <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                                  {listPrice}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              {typeof savingsPct === "number" && savingsPct > 0 && (
                                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                  -{savingsPct}%
                                </span>
                              )}
                              {inStock && (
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
                          </div>
                        ) : (
                          <span className="text-xs text-[#100d0c]/50">Consultar en Amazon</span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-4 text-right">
                      <AmazonButton
                        queryES={product.queryES}
                        queryUS={product.queryUS}
                        asinES={liveItem?.asin || product.asinES}
                        asinUS={product.asinUS}
                        liveUrl={isLiveES ? liveItem?.detail_page_url : null}
                        isLiveES={isLiveES}
                        label="Ver en Amazon"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {latestFetchedAt && (
            <div className="border-t border-[#100d0c]/10 bg-[#faf5f2] px-4 py-2.5 font-mono text-[10px] text-[#100d0c]/60">
              Precios y disponibilidad de Amazon.es consultados el {latestFetchedAt}. Sujetos a
              cambios en Amazon.
            </div>
          )}
        </div>
      )}
    </section>
  );
}

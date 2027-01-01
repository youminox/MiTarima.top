"use client";

import { useEffect, useMemo, useState } from "react";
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
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  /** When passed (including null), parent manages batching; when undefined, card fetches standalone. */
  liveItem?: AmazonLiveItem | null;
  isLiveES?: boolean;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
  loadingLive?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  liveItem: externalLiveItem,
  isLiveES: externalIsLiveES,
  alternatives: externalAlternatives,
  variations: externalVariations,
  loadingLive = false,
}: AmazonProductCardProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [standaloneLiveItem, setStandaloneLiveItem] = useState<AmazonLiveItem | null>(null);
  const [standaloneAlternatives, setStandaloneAlternatives] = useState<AmazonLiveItem[]>([]);
  const [standaloneVariations, setStandaloneVariations] = useState<AmazonLiveVariation[]>([]);
  const [standaloneLive, setStandaloneLive] = useState(false);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const isControlled = externalLiveItem !== undefined;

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
    if (isControlled || region !== "ES") return;
    let active = true;

    const cleanAsin = product.asinES?.trim().toUpperCase() || null;
    const query = product.queryES?.trim() || product.name;

    fetchAmazonBundleES({
      asins: cleanAsin ? [cleanAsin] : [],
      searchQueries: query ? [query] : [],
      variationAsin: cleanAsin,
    }).then((res) => {
      if (!active) return;
      const searchMatches = query ? res.searches[query] || [] : [];
      const primary =
        (cleanAsin && res.items[cleanAsin]) ||
        searchMatches[0] ||
        null;
      setStandaloneLiveItem(primary);
      setStandaloneLive(Boolean(res.live && primary));
      setStandaloneVariations(res.variations || []);
      setStandaloneAlternatives(
        searchMatches.filter(
          (m) => m.in_stock && !m.is_out_of_stock && m.asin !== primary?.asin
        )
      );
    });

    return () => {
      active = false;
    };
  }, [isControlled, region, product.asinES, product.queryES, product.name]);

  const baseLiveItem = isControlled ? externalLiveItem : standaloneLiveItem;
  const isLiveES = Boolean(
    region === "ES" && (isControlled ? externalIsLiveES : standaloneLive) && baseLiveItem
  );
  const variations = useMemo(
    () => (isControlled ? externalVariations || [] : standaloneVariations),
    [isControlled, externalVariations, standaloneVariations]
  );
  const alternatives = useMemo(
    () =>
      (isControlled ? externalAlternatives || [] : standaloneAlternatives).filter(
        (alt) => alt.in_stock && !alt.is_out_of_stock && alt.asin !== baseLiveItem?.asin
      ),
    [isControlled, externalAlternatives, standaloneAlternatives, baseLiveItem?.asin]
  );

  const selectedVariation = useMemo(() => {
    if (!selectedVariationAsin || variations.length === 0) return null;
    return variations.find((v) => v.asin === selectedVariationAsin) || null;
  }, [selectedVariationAsin, variations]);

  const activeImageUrl = isLiveES
    ? selectedVariation?.image_url ||
      baseLiveItem?.image_large_url ||
      baseLiveItem?.image_medium_url ||
      null
    : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeImageUrl]);

  const activePriceDisplay = isLiveES
    ? selectedVariation?.price_display || baseLiveItem?.price_display || null
    : null;
  const activeListPriceDisplay = isLiveES
    ? selectedVariation?.list_price_display || baseLiveItem?.list_price_display || null
    : null;
  const activeSavingsPct = isLiveES
    ? selectedVariation?.savings_percentage ?? baseLiveItem?.savings_percentage ?? null
    : null;
  const activeInStock = isLiveES
    ? selectedVariation
      ? selectedVariation.in_stock && !selectedVariation.is_out_of_stock
      : Boolean(baseLiveItem?.in_stock && !baseLiveItem?.is_out_of_stock)
    : false;
  const activeOutOfStock = isLiveES
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(baseLiveItem?.is_out_of_stock)
    : false;
  const activeUrl = isLiveES
    ? selectedVariation?.detail_page_url || baseLiveItem?.detail_page_url || null
    : null;

  const hasLivePrice = Boolean(isLiveES && activePriceDisplay);
  const formattedFetchedAt = hasLivePrice
    ? formatAmazonFetchedAt(baseLiveItem?.fetched_at)
    : null;

  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/35 hover:shadow-lg sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Live HD Amazon Product Image in clean white frame (ES live only) */}
        {activeImageUrl && !imgFailed && (
          <a
            href={activeUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-inner sm:h-40 sm:w-40"
          >
            <img
              src={activeImageUrl}
              alt={selectedVariation?.title || baseLiveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </a>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                    #{index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-3 py-1 text-xs font-bold text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {hasLivePrice && activeInStock && (
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {activeOutOfStock && (
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                    ⚠ Temporalmente sin stock
                  </span>
                )}
              </div>
              <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para:{" "}
                <span className="font-semibold text-[#100d0c]/80">{product.bestFor}</span>
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8]/70 p-1 text-[11px] font-bold">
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
          </div>

          {/* Strict Hybrid Pricing Strip: ONLY shown when region === "ES" && live && price_display */}
          {hasLivePrice && (
            <div className="mt-3 flex flex-wrap items-baseline gap-2.5 rounded-2xl border border-emerald-900/12 bg-[#faf5f2] px-4 py-2.5">
              <span className="font-mono text-2xl font-black tracking-tight text-[#100d0c]">
                {activePriceDisplay}
              </span>
              {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                <span className="font-mono text-sm text-[#100d0c]/50 line-through">
                  {activeListPriceDisplay}
                </span>
              )}
              {typeof activeSavingsPct === "number" && activeSavingsPct > 0 && (
                <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
                  -{activeSavingsPct}%
                </span>
              )}
              <span className="ml-auto font-mono text-[11px] font-semibold text-[#100d0c]/60">
                Amazon.es en directo
              </span>
            </div>
          )}

          {loadingLive && region === "ES" && !hasLivePrice && (
            <div className="mt-3 h-4 w-48 animate-pulse rounded-full bg-[#ece0d8]" />
          )}

          {/* Interactive GetVariations Selector (ES live when variations.length > 1) */}
          {isLiveES && variations.length > 1 && (
            <div className="mt-3 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                Variantes disponibles en Amazon.es
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const isSelected =
                    (selectedVariationAsin || baseLiveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        isSelected
                          ? "border-[#c8101a] bg-[#100d0c] text-white"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span className="ml-1.5 font-mono text-[11px] opacity-85">
                          · {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Amber Out-of-Stock Alert + Automatic In-Stock Alternatives via SearchItems */}
      {activeOutOfStock && (
        <div className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 p-4">
          <p className="text-xs font-black uppercase tracking-wider text-amber-900">
            ⚠ Temporalmente sin stock en Amazon.es
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-900/85">
            Este modelo concreto figura sin disponibilidad inmediata ahora mismo.{" "}
            {alternatives.length > 0
              ? "Alternativas equivalentes disponibles en stock en este momento:"
              : "Puedes comprobar disponibilidad de otros vendedores en el enlace de Amazon."}
          </p>
          {alternatives.length > 0 && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {alternatives.slice(0, 2).map((alt) => (
                <a
                  key={alt.asin}
                  href={alt.detail_page_url || "#"}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-amber-900/15 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                >
                  {(alt.image_medium_url || alt.image_large_url) && (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                      <img
                        src={alt.image_medium_url || alt.image_large_url || ""}
                        alt={alt.title || "Alternativa en stock"}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-bold text-[#100d0c]">
                      {alt.title || alt.asin}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {alt.price_display && (
                        <span className="font-mono text-xs font-black text-[#c8101a]">
                          {alt.price_display}
                        </span>
                      )}
                      <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-[#100d0c]/10 bg-[#faf5f2] px-2.5 py-1 font-mono text-xs text-[#100d0c]/85"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-4 text-[15px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#c8101a]/15 bg-[#c8101a]/[0.04] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <div className="space-y-0.5">
          <span className="block text-xs font-semibold text-[#100d0c]/60">
            Enlace verificado de afiliado Amazon · Sin coste extra para ti
          </span>
          {formattedFetchedAt && (
            <span className="block font-mono text-[10px] text-[#100d0c]/50">
              Precio y disponibilidad de Amazon.es consultados el {formattedFetchedAt} (sujetos a
              cambios).
            </span>
          )}
        </div>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={selectedVariation?.asin || baseLiveItem?.asin || product.asinES}
          asinUS={product.asinUS}
          liveUrl={activeUrl}
          livePriceDisplay={activePriceDisplay}
          isLiveES={isLiveES}
          label={activeOutOfStock ? "Ver opciones en Amazon" : "Ver oferta en Amazon"}
        />
      </div>
    </article>
  );
}

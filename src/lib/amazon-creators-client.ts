"use client";

import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_SEARCH_QUERIES_PER_CALL = 6;
const MAX_ASINS_PER_CALL = 10;
const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string | null;
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  country: "ES";
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const inflightRequests = new Map<string, Promise<AmazonBundleResponse>>();

function normalizeAsin(value?: string | null): string | null {
  if (!value) return null;
  const clean = value.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function normalizeQuery(value?: string | null): string | null {
  if (!value) return null;
  const clean = value.trim().replace(/\s+/g, " ");
  return clean.length > 0 ? clean.slice(0, 140) : null;
}

function emptyBundle(partnerTag: string, reason?: string): AmazonBundleResponse {
  return {
    ok: false,
    country: "ES",
    partner_tag: partnerTag,
    live: false,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

async function fetchSingleBundleChunk(payload: {
  asins: string[];
  searchQueries: string[];
  variationAsin: string | null;
  partnerTag: string;
}): Promise<AmazonBundleResponse> {
  const key = JSON.stringify({
    a: [...payload.asins].sort(),
    q: [...payload.searchQueries].sort(),
    v: payload.variationAsin || "",
    t: payload.partnerTag,
  });

  const now = Date.now();
  const cached = bundleCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inflight = inflightRequests.get(key);
  if (inflight) {
    return inflight;
  }

  const promise = (async (): Promise<AmazonBundleResponse> => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: payload.partnerTag,
          asins: payload.asins,
          search_queries: payload.searchQueries,
          variation_asin: payload.variationAsin || undefined,
        }),
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      if (!res.ok) {
        const fallback = emptyBundle(payload.partnerTag, `http_${res.status}`);
        bundleCache.set(key, { value: fallback, expiresAt: Date.now() + 60_000 });
        return fallback;
      }

      const data = (await res.json()) as Partial<AmazonBundleResponse>;
      const normalized: AmazonBundleResponse = {
        ok: Boolean(data?.ok),
        country: "ES",
        partner_tag: data?.partner_tag || payload.partnerTag,
        live: Boolean(data?.live),
        reason: data?.reason,
        items: data?.items && typeof data.items === "object" ? data.items : {},
        searches:
          data?.searches && typeof data.searches === "object" ? data.searches : {},
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };

      const ttl = normalized.live ? CLIENT_CACHE_TTL_MS : 2 * 60 * 1000;
      bundleCache.set(key, { value: normalized, expiresAt: Date.now() + ttl });
      return normalized;
    } catch {
      return emptyBundle(payload.partnerTag, "network_error");
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}

export async function fetchAmazonBundleES(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;
  const asins = Array.from(
    new Set((req.asins || []).map(normalizeAsin).filter(Boolean) as string[])
  );
  const searchQueries = Array.from(
    new Set((req.searchQueries || []).map(normalizeQuery).filter(Boolean) as string[])
  );
  const variationAsin = normalizeAsin(req.variationAsin);

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return emptyBundle(partnerTag, "empty_request");
  }

  const asinChunks: string[][] = [];
  for (let i = 0; i < asins.length; i += MAX_ASINS_PER_CALL) {
    asinChunks.push(asins.slice(i, i + MAX_ASINS_PER_CALL));
  }
  const queryChunks: string[][] = [];
  for (let i = 0; i < searchQueries.length; i += MAX_SEARCH_QUERIES_PER_CALL) {
    queryChunks.push(searchQueries.slice(i, i + MAX_SEARCH_QUERIES_PER_CALL));
  }

  const totalChunks = Math.max(asinChunks.length, queryChunks.length, 1);
  const chunkPromises: Promise<AmazonBundleResponse>[] = [];

  for (let i = 0; i < totalChunks; i++) {
    chunkPromises.push(
      fetchSingleBundleChunk({
        asins: asinChunks[i] || [],
        searchQueries: queryChunks[i] || [],
        variationAsin: i === 0 ? variationAsin : null,
        partnerTag,
      })
    );
  }

  const results = await Promise.all(chunkPromises);
  const merged: AmazonBundleResponse = {
    ok: results.some((r) => r.ok),
    country: "ES",
    partner_tag: partnerTag,
    live: results.some((r) => r.live),
    reason: results.find((r) => r.reason)?.reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  for (const res of results) {
    Object.assign(merged.items, res.items);
    Object.assign(merged.searches, res.searches);
    if (merged.variations.length === 0 && res.variations.length > 0) {
      merged.variations = res.variations;
      merged.dimensions = res.dimensions;
    }
  }

  return merged;
}

export async function fetchAmazonVariationsES(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[]; live: boolean }> {
  const clean = normalizeAsin(asin);
  if (!clean) return { dimensions: [], variations: [], live: false };
  const res = await fetchAmazonBundleES({ variationAsin: clean, partnerTag });
  return {
    dimensions: res.dimensions,
    variations: res.variations,
    live: res.variations.length > 0,
  };
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
}

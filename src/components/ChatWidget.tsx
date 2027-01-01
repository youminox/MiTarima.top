"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface RecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  category?: string | null;
  reason?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  live?: boolean;
  region?: AmazonRegion;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: RecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor técnico de MiTarima.top. Dime qué piso quieres instalar o renovar (laminado, vinílico SPC, parquet o tarima exterior) y te ayudo con cajas, merma, base aislante y herramientas recomendadas en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Cuántas cajas y rodapiés necesito para un salón de 28 m²?",
  "¿Base aislante XPS 5 mm o manta densa 1.5 mm para suelo vinílico SPC?",
  "¿Qué guillotina Wolfcraft corta tanto suelo laminado como vinilo SPC?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("mitarima-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [failedThumbKeys, setFailedThumbKeys] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("mitarima_visitor_id");
      if (!vid) {
        vid = `mt-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("mitarima_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: RecommendedProduct) {
    try {
      const payload = JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: prod.id || prod.asin || "chat-product",
        article_title: prod.title,
        category: prod.category || "chat-amazon-product",
        target_url: prod.url,
        page_url: window.location.href,
      });
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon(CHAT_ENDPOINT, blob)) return;
      }
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const activeRegion = detectUserAmazonRegion();
      setRegion(activeRegion);
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: activeRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts: RecommendedProduct[] = Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestra Calculadora de Pisos en MiTarima.top/calculadora/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, calcula tus tablas, cajas y zócalos al instante en MiTarima.top/calculadora/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div
          role="dialog"
          aria-label="Asistente de MiTarima.top"
          className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#f6eee9] shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor MiTarima<span className="text-[#c8101a]">.top</span>
              </p>
              <p className="font-mono text-[10px] text-[#ece0d8]/70">
                Pisos, bases aislantes, merma y herramientas ·{" "}
                {region === "ES" ? "🇪🇸 Amazon.es" : "🌎 Amazon.com"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => {
              const liveProductsWithTimestamp = (m.recommended_products || []).filter(
                (p) => p.live === true && p.region === "ES" && Boolean(p.price_display) && p.fetched_at
              );
              const fetchedLabel =
                liveProductsWithTimestamp.length > 0
                  ? formatAmazonFetchedAt(liveProductsWithTimestamp[0].fetched_at)
                  : null;

              return (
                <div key={idx} className="space-y-2">
                  <div
                    className={`max-w-[90%] whitespace-pre-line rounded-2xl px-4 py-3 leading-relaxed ${
                      m.role === "user"
                        ? "ml-auto bg-[#c8101a] text-white"
                        : "border border-[#100d0c]/10 bg-white text-[#100d0c] shadow-sm"
                    }`}
                  >
                    {m.content}
                  </div>

                  {m.role === "assistant" &&
                    m.recommended_products &&
                    m.recommended_products.length > 0 && (
                      <div className="space-y-2 pl-1">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/60">
                          Productos recomendados en Amazon
                        </p>
                        {m.recommended_products.map((prod, pIdx) => {
                          const thumbKey = `${idx}-${pIdx}-${prod.asin || prod.id || prod.title}`;
                          const showLiveESPrice = Boolean(
                            prod.live === true &&
                              prod.region === "ES" &&
                              prod.price_display
                          );
                          const showThumb = Boolean(
                            prod.image_url && !failedThumbKeys[thumbKey]
                          );

                          return (
                            <div
                              key={thumbKey}
                              className="flex items-start gap-3 rounded-2xl border border-[#100d0c]/12 bg-white p-3 shadow-xs transition-colors hover:border-[#c8101a]/50"
                            >
                              {showThumb && (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                                  <img
                                    src={prod.image_url!}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setFailedThumbKeys((prev) => ({
                                        ...prev,
                                        [thumbKey]: true,
                                      }))
                                    }
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                              )}

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {showLiveESPrice && prod.in_stock && !prod.is_out_of_stock && (
                                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {prod.live === true &&
                                    prod.region === "ES" &&
                                    prod.is_out_of_stock && (
                                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-900">
                                        Sin stock
                                      </span>
                                    )}
                                </div>

                                <p className="line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>

                                {prod.reason && (
                                  <p className="line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
                                    {prod.reason}
                                  </p>
                                )}

                                {showLiveESPrice && (
                                  <div className="flex flex-wrap items-baseline gap-1.5 pt-0.5">
                                    <span className="font-mono text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="font-mono text-[10px] text-[#100d0c]/45 line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {typeof prod.savings_percentage === "number" &&
                                      prod.savings_percentage > 0 && (
                                        <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                                          -{prod.savings_percentage}%
                                        </span>
                                      )}
                                  </div>
                                )}

                                <div className="pt-1">
                                  <a
                                    href={prod.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    onClick={() => trackProductClick(prod)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                  >
                                    <span>
                                      Ver en{" "}
                                      {prod.region === "US" ? "Amazon.com" : "Amazon.es"}
                                    </span>
                                    <span aria-hidden="true">↗</span>
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {fetchedLabel && (
                          <p className="font-mono text-[9px] text-[#100d0c]/50">
                            Precios Amazon.es consultados el {fetchedLabel} (sujetos a cambios).
                          </p>
                        )}
                      </div>
                    )}
                </div>
              );
            })}
            {loading && (
              <div className="max-w-[70%] rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-3 font-mono text-xs text-[#100d0c]/65">
                Consultando ficha técnica...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#ece0d8]/60 px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda sobre tarima o pisos..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2.5 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c8101a] text-sm font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
              aria-label="Enviar mensaje"
            >
              →
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#100d0c] px-5 py-3.5 text-sm font-black text-white shadow-2xl ring-2 ring-[#c8101a]/80 transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a]"
          aria-label="Abrir chat de asesoría de pisos y tarimas"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span>Asesor de Pisos</span>
        </button>
      )}
    </div>
  );
}

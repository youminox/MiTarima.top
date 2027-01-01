import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelFloorScrollFilm from "@/components/home/RavelFloorScrollFilm";
import RavelFloorShowcaseSection from "@/components/home/RavelFloorShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import FlooringCalculator from "@/components/FlooringCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Pisos Laminados, Vinílicos SPC, Tarima Exterior y Calculadora`,
  description:
    "Guía especializada en español sobre instalación y renovación de pisos laminados, vinílicos SPC, parquet y tarimas de exterior. Calculadora de tablas, paquetes, zócalos, desperdicio y presupuesto.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Pisos Laminados, Vinílicos SPC, Parquet y Calculadora de Materiales`,
    description:
      "Calcula cuántas tablas, cajas, metros de zócalo y base aislante necesitas y compara las mejores herramientas en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuánto porcentaje de desperdicio (merma) debo añadir al calcular cajas de tarima o vinílico SPC?",
    a: "Para instalación recta longitudinal estándar añade un 7% (hasta 10% si hay paredes torcidas o pasillos con muchos quiebros). Si colocas en diagonal a 45° suma un 12%, y en patrón espiga (herringbone) o Chevron debes añadir un 15% por los recortes triangulares de arranque y cierre.",
  },
  {
    q: "¿Qué diferencia real hay entre un suelo laminado AC5 y un piso vinílico SPC clic?",
    a: "El laminado usa un tablero de fibras de madera de alta densidad (HDF) más cálido al tacto pero vulnerable si sufre inundaciones prolongadas; el vinílico SPC tiene núcleo rígido mineral (piedra caliza + polímeros) 100% impermeable apto para baños, cocinas y sótanos sin hincharse.",
  },
  {
    q: "¿Puedo poner una base aislante gruesa de espuma XPS de 5 mm debajo de un suelo vinílico SPC?",
    a: "No. Las bases blandas o gruesas de 3 a 5 mm hacen flexionar los perfiles clic delgados del SPC y rompen las pestañas en pocos meses. Un suelo SPC sin manta integrada exige una base de alta densidad (>= 200-400 kPa) de 1 a 1.5 mm, y si ya trae base IXPE adherida nunca debes duplicarla.",
  },
  {
    q: "¿Cómo se calculan los metros lineales de zócalo/rodapié y cuántos cartuchos de adhesivo hacen falta?",
    a: "Suma el perímetro completo de cada estancia, resta 0.82 m por cada hueco de puerta y añade un 8% extra para los cortes a inglete en esquinas. Como referencia práctica, cada cartucho de polímero MS de 290 ml rinde entre 10 y 12 metros lineales de rodapié.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Flooring Film (700svh) + Fixed Chalk-Reel Rail */}
      <RavelFloorScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Layout Thread */}
      <RavelFloorShowcaseSection />

      {/* 3. Interactive Flooring, Skirting, Waste & Budget Calculator */}
      <FlooringCalculator publishedSlugs={publishedSlugs} />

      {/* 3.5. Live Amazon ES / Hybrid Star Products Showcase */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales principales de nuestra guía: guillotinas Wolfcraft,
                  multiherramientas Bosch, bases aislantes Arbiton, niveles láser Huepar, baldosas
                  exterior WPC, polímeros MS Pattex y sistemas de mantenimiento Bona en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                      Leer análisis →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Flooring Silos / Categories */}
      <section
        id="categorias"
        className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24"
      >
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura de Silos · 8 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Domina cada fase de tu reforma.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cada categoría reúne rankings pilares, análisis de modelos reales en Amazon, guías de
              marca, comparativas cara a cara y manuales técnicos de instalación, nivelación y
              cuidado de pisos.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                data-reveal=""
                className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a] hover:bg-white hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{cluster.icon}</span>
                    <span className="rounded-full bg-[#100d0c] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#ece0d8]">
                      {countByCluster.get(cluster.id) || 0} guías
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {cluster.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {cluster.description}
                  </p>
                </div>
                <p className="mt-4 font-mono text-[11px] font-bold text-[#0a2a9c] group-hover:text-[#c8101a]">
                  Explorar categoría →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#f6eee9] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias y Manuales de Obra
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías técnicas imprescindibles.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c] hover:shadow-lg"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      Guía Técnica · {info.readTime}
                    </span>
                    <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                      {info.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#100d0c]/75">
                      {info.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer manual →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24">
        <div className="wrap max-w-4xl">
          <span className="inline-flex rounded-full bg-[#7a4a00] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Dudas Frecuentes de Instalación
          </span>
          <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
            Preguntas clave antes de empezar.
          </h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-[#100d0c]/12 bg-[#f6eee9] p-5 open:border-[#c8101a]/45 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                  <span>{item.q}</span>
                  <span className="text-[#c8101a] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

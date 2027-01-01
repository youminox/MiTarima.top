import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";

function stripStaticPriceColumns(table?: ArticleTable): ArticleTable | null {
  if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) || table.rows.length === 0) {
    return null;
  }
  const keepIndices: number[] = [];
  table.headers.forEach((header, idx) => {
    const headerHasPrice = /precio|€|\$|coste aproximado|coste orientativo/i.test(header);
    const cellsHaveCurrency = table.rows.some((r) => /[€$]/.test(String(r[idx] || "")));
    if (!headerHasPrice && !cellsHaveCurrency) {
      keepIndices.push(idx);
    }
  });
  if (keepIndices.length < 2) return null;
  return {
    caption: table.caption,
    headers: keepIndices.map((i) => table.headers[i]),
    rows: table.rows.map((r) => keepIndices.map((i) => r[i] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const sanitizedComparisonTable = stripStaticPriceColumns(article.comparisonTable);
  const showImage = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );

  const tocItems: { id: string; label: string }[] = [];
  if (sanitizedComparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis técnico y alternativas en Amazon"
            : article.transactionalSubtype === "vs-comparison"
              ? "Modelos enfrentados cara a cara"
              : "Mejores modelos recomendados en Amazon"
          : "Producto recomendado en Amazon",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length >= 2
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((prod, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: prod.name,
      })),
    });
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": schemaGraph,
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="pb-20 pt-28 sm:pt-32">
        <div className="wrap">
          <nav aria-label="Migas de pan" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#100d0c]/65">
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#100d0c]">{article.title}</span>
          </nav>

          <div className="mb-6 rounded-2xl border border-[#100d0c]/12 bg-white/80 px-4 py-3 text-xs leading-relaxed text-[#100d0c]/75">
            <strong>Transparencia editorial:</strong> Como Afiliado de Amazon, {SITE_DOMAIN} puede
            recibir una pequeña comisión si compras mediante nuestros enlaces verificados, sin
            coste adicional para ti.{" "}
            <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#c8101a] underline">
              Más detalles
            </Link>
            .
          </div>

          {showImage && article.image ? (
            <header className="grid items-center gap-8 rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-6 text-[#ece0d8] sm:p-10 lg:grid-cols-12">
              <div className="min-w-0 space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white"
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                  {article.transactionalSubtype && (
                    <span className="rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#ece0d8]">
                      {SUBTYPE_LABELS[article.transactionalSubtype]}
                    </span>
                  )}
                  <span className="font-mono text-xs text-[#ece0d8]/70">{article.readTime}</span>
                </div>

                <h1 className="text-3xl font-black leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl">
                  {article.title}
                </h1>
                <p className="text-base leading-relaxed text-[#ece0d8]/82">
                  {article.metaDescription}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-[#ece0d8]/65">
                  <span>
                    Por{" "}
                    <Link
                      href="/carlos-eden-lingan-borja/"
                      className="font-bold text-white underline"
                    >
                      {LEGAL_OWNER.name}
                    </Link>
                  </span>
                  <span>·</span>
                  <span>Actualizado: {article.updatedAt || article.releaseAt}</span>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <div className="overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#1e1917] shadow-2xl">
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    width={article.imageWidth || 840}
                    height={article.imageHeight || 560}
                    className="aspect-[3/2] h-auto w-full object-cover"
                  />
                </div>
              </div>
            </header>
          ) : (
            <header className="relative overflow-hidden rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-7 text-[#ece0d8] sm:p-11">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#c8101a]/20 blur-3xl"
              />
              <div className="relative z-10 max-w-4xl space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white"
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                  <span className="rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#ece0d8]">
                    {article.transactionalSubtype
                      ? SUBTYPE_LABELS[article.transactionalSubtype]
                      : "Guía Técnica"}
                  </span>
                  <span className="font-mono text-xs text-[#ece0d8]/70">{article.readTime}</span>
                  {!isPublished && (
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                      Programado: {article.releaseAt}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-black leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl">
                  {article.title}
                </h1>
                <p className="text-base leading-relaxed text-[#ece0d8]/82">
                  {article.metaDescription}
                </p>

                {article.floorSpecBadge && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {article.floorSpecBadge.floorType && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs text-white">
                        Superficie: {article.floorSpecBadge.floorType}
                      </span>
                    )}
                    {article.floorSpecBadge.thicknessOrSpec && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs text-white">
                        Especificación: {article.floorSpecBadge.thicknessOrSpec}
                      </span>
                    )}
                    {article.floorSpecBadge.useCase && (
                      <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs text-white">
                        Aplicación: {article.floorSpecBadge.useCase}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-[#ece0d8]/65">
                  <span>
                    Equipo Editorial{" "}
                    <Link
                      href="/carlos-eden-lingan-borja/"
                      className="font-bold text-white underline"
                    >
                      {LEGAL_OWNER.name}
                    </Link>
                  </span>
                  <span>·</span>
                  <span>Fecha: {article.publishedAt || article.releaseAt}</span>
                </div>
              </div>
            </header>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-10 lg:col-span-8">
              <section className="rounded-[1.75rem] border-l-4 border-[#c8101a] bg-white p-6 shadow-sm sm:p-7">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  {article.type === "transactional"
                    ? "Veredicto Rápido y Puntos Clave"
                    : "Respuesta Directa"}
                </p>
                <p className="mt-2.5 text-[16px] leading-relaxed text-[#100d0c]/90">
                  {article.directAnswer}
                </p>
              </section>

              {sanitizedComparisonTable && sanitizedComparisonTable.rows.length > 0 && (
                <section id="tabla-comparativa" className="scroll-mt-28">
                  <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                    {sanitizedComparisonTable.caption || "Tabla comparativa rápida"}
                  </h2>
                  <div className="mt-4 overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm">
                    <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                      <thead className="bg-[#100d0c] text-[#ece0d8]">
                        <tr>
                          {sanitizedComparisonTable.headers.map((h, i) => (
                            <th key={i} className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#100d0c]/10">
                        {sanitizedComparisonTable.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#f6eee9]/65">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3.5 ${
                                  cIdx === 0 ? "font-black text-[#100d0c]" : "text-[#100d0c]/80"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {article.products && article.products.length > 0 && (
                <AmazonLiveComparisonBlock
                  products={article.products}
                  heading={
                    article.type === "transactional"
                      ? article.transactionalSubtype === "single-product"
                        ? "Análisis en detalle y alternativas reales en Amazon"
                        : article.transactionalSubtype === "vs-comparison"
                          ? "Modelos enfrentados cara a cara en Amazon"
                          : "Mejores modelos seleccionados en Amazon"
                      : "Producto recomendado en Amazon para esta guía"
                  }
                />
              )}

              <div className="space-y-9">
                {article.sections.map((sec, idx) => {
                  const secId = sec.id || slugifyId(sec.heading, idx);
                  return (
                    <section key={secId} id={secId} className="scroll-mt-28 space-y-4">
                      {sec.level === 3 ? (
                        <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                          {sec.heading}
                        </h3>
                      ) : (
                        <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                          {sec.heading}
                        </h2>
                      )}

                      {(sec.paragraphs || []).map((p, pIdx) => (
                        <p key={pIdx} className="text-[16.5px] leading-[1.7] text-[#100d0c]/88">
                          {p}
                        </p>
                      ))}

                      {sec.bullets && sec.bullets.length > 0 && (
                        <ul className="space-y-2.5 rounded-2xl border border-[#100d0c]/10 bg-white p-5 text-[15.5px] text-[#100d0c]/88">
                          {sec.bullets.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2.5">
                              <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {sec.callout && (
                        <div className="rounded-2xl border border-[#0a2a9c]/20 bg-[#0a2a9c]/[0.06] p-5">
                          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                            {sec.callout.label}
                          </p>
                          <p className="mt-1.5 text-[15px] leading-relaxed text-[#100d0c]/88">
                            {sec.callout.text}
                          </p>
                        </div>
                      )}

                      {sec.table && sec.table.rows.length > 0 && (
                        <div className="overflow-x-auto rounded-[1.25rem] border border-[#100d0c]/12 bg-white shadow-sm">
                          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                            <thead className="bg-[#100d0c] text-[#ece0d8]">
                              <tr>
                                {sec.table.headers.map((h, i) => (
                                  <th key={i} className="px-4 py-3 font-mono text-xs font-bold uppercase">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#100d0c]/10">
                              {sec.table.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-[#f6eee9]/60">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-4 py-3 ${
                                        cIdx === 0 ? "font-bold text-[#100d0c]" : "text-[#100d0c]/80"
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>

              {article.buyersGuide && (
                <section
                  id="guia-de-compra"
                  className="scroll-mt-28 rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm sm:p-8"
                >
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                    Criterios Técnicos de Compra
                  </span>
                  <h2 className="mt-2 text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                    {article.buyersGuide.heading}
                  </h2>
                  <div className="mt-4 space-y-4">
                    {article.buyersGuide.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-[16px] leading-[1.7] text-[#100d0c]/85">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {article.faqs && article.faqs.length > 0 && (
                <section id="preguntas-frecuentes" className="scroll-mt-28 space-y-4">
                  <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                    Preguntas frecuentes
                  </h2>
                  <div className="space-y-3">
                    {article.faqs.map((faq, idx) => (
                      <details
                        key={idx}
                        open={idx === 0}
                        className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5 transition-colors open:border-[#c8101a]/40"
                      >
                        <summary className="cursor-pointer list-none font-black text-[#100d0c] flex items-center justify-between gap-4">
                          <span>{faq.question}</span>
                          <span className="text-[#c8101a] transition-transform group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <p className="mt-3 text-[15px] leading-relaxed text-[#100d0c]/82">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              <section className="rounded-[2rem] border border-[#100d0c]/12 bg-[#f6eee9] p-6 sm:p-7">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Autoría y Metodología Editorial Verificada
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/85">
                  Artículo revisado bajo los criterios técnicos de{" "}
                  <Link href="/sobre-nosotros/" className="font-bold text-[#100d0c] underline">
                    {SITE_DOMAIN}
                  </Link>{" "}
                  y respaldado por su fundador y propietario{" "}
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="font-black text-[#c8101a] underline"
                  >
                    {LEGAL_OWNER.name}
                  </Link>
                  . Contrastamos normas EN 13329, resistencia a la compresión en bases aislantes,
                  humedad residual CM%, dilataciones térmicas y rendimiento real de herramientas en obra.
                </p>
              </section>
            </div>

            <aside className="min-w-0 space-y-6 lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                {tocItems.length > 0 && (
                  <nav
                    aria-label="Tabla de contenidos"
                    className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm"
                  >
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                      En esta guía
                    </p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {tocItems.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="block py-0.5 font-semibold text-[#100d0c]/80 transition-colors hover:text-[#c8101a]"
                          >
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}

                <div className="rounded-[1.75rem] bg-[#100d0c] p-6 text-[#ece0d8]">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
                    Herramienta Gratuita
                  </p>
                  <h3 className="mt-2 text-xl font-black text-white">
                    Calculadora de Pisos y Merma
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#ece0d8]/80">
                    Calcula al segundo cuántas tablas, cajas cerradas, metros de zócalo, rollos de
                    base aislante y presupuesto exacto necesita tu ambiente.
                  </p>
                  <Link
                    href="/calculadora/"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#c8101a] px-5 py-3 text-sm font-black text-white transition-colors hover:bg-[#a90c15]"
                  >
                    Abrir Calculadora →
                  </Link>
                </div>

                {related.length > 0 && (
                  <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                      Guías y Rankings Relacionados
                    </p>
                    <ul className="mt-3 divide-y divide-[#100d0c]/10">
                      {related.map((rel) => (
                        <li key={rel.slug} className="py-3 first:pt-0 last:pb-0">
                          <Link
                            href={`/${rel.slug}/`}
                            className="group block space-y-1"
                          >
                            <span className="font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                              {rel.transactionalSubtype
                                ? SUBTYPE_LABELS[rel.transactionalSubtype]
                                : "Guía Técnica"}
                            </span>
                            <p className="text-sm font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                              {rel.title}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}

import type { Metadata } from "next";
import FlooringCalculator from "@/components/FlooringCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Tarima, Suelo Laminado, Vinílico SPC y Zócalos | ${SITE_DOMAIN}`,
  description:
    "Calcula exactamente cuántas tablas, paquetes/cajas cerradas, metros de zócalo/rodapié, base aislante, rastreles, porcentaje de desperdicio y presupuesto total necesitas para instalar tu piso.",
  alternates: { canonical: `${SITE_URL}/calculadora/` },
};

export default function CalculatorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `Calculadora de Tarimas y Pisos — ${SITE_DOMAIN}`,
    url: `${SITE_URL}/calculadora/`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    inLanguage: "es",
    description:
      "Calculadora gratuita en español para determinar tablas, cajas, metros de zócalo, base aislante, rastreles de exterior, desperdicio y presupuesto total en pisos laminados, vinílicos SPC, parquet y tarimas.",
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <FlooringCalculator publishedSlugs={publishedSlugs} />
    </div>
  );
}

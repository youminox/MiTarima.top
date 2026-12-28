import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Pisos y Tarimas | ${SITE_DOMAIN}`,
  description:
    "Explora todos los rankings, reseñas de herramientas, bases aislantes, pisos vinílicos SPC, tarimas de exterior y manuales técnicos de instalación publicados en MiTarima.top.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuidesIndexPage() {
  const published = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías, Rankings y Análisis"
      badge={`Catálogo Activo · ${SITE_DOMAIN}`}
      description="Archivo completo de comparativas de herramientas, análisis de modelos en Amazon y guías técnicas de instalación, nivelación y mantenimiento de tarimas, laminados, vinílicos SPC y parquet."
      articles={published}
      currentPage={1}
      basePath="/guias"
    />
  );
}

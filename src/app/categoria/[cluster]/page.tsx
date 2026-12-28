import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const meta = getClusterById(cluster);
  if (!meta) return { title: "Categoría no encontrada", robots: { index: false, follow: false } };
  return {
    title: meta.seoTitle,
    description: meta.seoDescription,
    alternates: { canonical: `${SITE_URL}/categoria/${meta.id}/` },
  };
}

export default async function ClusterHubPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster } = await params;
  const meta = getClusterById(cluster);
  if (!meta) notFound();

  const articles = getPublishedArticlesByCluster(meta.id);
  return (
    <ClusterHubView
      title={meta.name}
      badge={meta.badge}
      description={meta.description}
      articles={articles}
      currentPage={1}
      basePath={`/categoria/${meta.id}`}
    />
  );
}

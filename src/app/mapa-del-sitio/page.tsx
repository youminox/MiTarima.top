import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio | ${SITE_DOMAIN}`,
  description: `Índice HTML completo de categorías, calculadora interactiva, páginas institucionales y artículos publicados en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function HtmlSitemapPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <header className="rounded-[2.25rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Rastreo HTML Limpio
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Mapa del Sitio de {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#ece0d8]/80">
            Acceso directo a la portada, calculadora de materiales, páginas legales, 8 categorías
            temáticas y las {published.length} guías actualmente activas e indexables.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales</h2>
            <ul className="mt-4 space-y-2 text-sm font-semibold text-[#0a2a9c]">
              <li><Link href="/" className="hover:text-[#c8101a] hover:underline">Inicio — {SITE_DOMAIN}</Link></li>
              <li><Link href="/calculadora/" className="hover:text-[#c8101a] hover:underline">Calculadora de Tablas, Cajas, Zócalos y Presupuesto</Link></li>
              <li><Link href="/guias/" className="hover:text-[#c8101a] hover:underline">Directorio de Guías y Comparativas</Link></li>
              <li><Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a] hover:underline">Propietario y Fundador (CARLOS EDEN LINGAN BORJA)</Link></li>
              <li><Link href="/sobre-nosotros/" className="hover:text-[#c8101a] hover:underline">Sobre Nosotros y Metodología Editorial</Link></li>
              <li><Link href="/aviso-afiliados-amazon/" className="hover:text-[#c8101a] hover:underline">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#c8101a] hover:underline">Política de Privacidad</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a] hover:underline">Términos y Condiciones</Link></li>
              <li><Link href="/aviso-legal/" className="hover:text-[#c8101a] hover:underline">Aviso Legal y Contacto</Link></li>
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Categorías Temáticas</h2>
            <ul className="mt-4 space-y-2 text-sm font-semibold text-[#0a2a9c]">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a] hover:underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((c) => {
            const list = published.filter((a) => a.cluster === c.id);
            if (list.length === 0) return null;
            return (
              <div key={c.id} className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
                <h2 className="text-lg font-black text-[#100d0c]">
                  {c.icon} {c.name} ({list.length})
                </h2>
                <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  {list.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="font-semibold text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

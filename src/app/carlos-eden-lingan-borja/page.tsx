import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} (Charlie Lingan) — Propietario y Fundador de ${SITE_DOMAIN}`,
  description: `Conoce a ${LEGAL_OWNER.name} (Charlie Lingan), propietario legal, fundador y responsable editorial de ${SITE_DOMAIN}. Contacto directo, propósito editorial y trayectoria empresarial.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    title: `${LEGAL_OWNER.name} — Fundador y Propietario de ${SITE_DOMAIN}`,
    description: `Responsable editorial y propietario legal de ${SITE_DOMAIN}. Contacto: ${LEGAL_OWNER.email}.`,
  },
};

export default function OwnerProfilePage() {
  const personSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#profilepage`,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        name: `${LEGAL_OWNER.name} — Propietario de ${SITE_DOMAIN}`,
        inLanguage: "es",
        mainEntity: {
          "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        email: `mailto:${LEGAL_OWNER.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lima",
          addressCountry: "PE",
        },
        jobTitle: `Fundador y Responsable Editorial de ${SITE_NAME}`,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        sameAs: [LEGAL_OWNER.officialUrl],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      <section className="pb-24 pt-28 sm:pt-32">
        <div className="wrap max-w-5xl space-y-10">
          <header className="relative overflow-hidden rounded-[2.5rem] border border-[#100d0c]/15 bg-[#100d0c] p-8 text-[#ece0d8] shadow-2xl sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#c8101a]/25 blur-3xl"
            />
            <div className="relative z-10 max-w-3xl space-y-5">
              <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                Propietario Legal · Fundador y Responsable Editorial
              </span>
              <h1 className="text-4xl font-black leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl">
                {LEGAL_OWNER.name}
              </h1>
              <p className="text-base leading-relaxed text-[#ece0d8]/85 sm:text-lg">
                Soy el propietario legal, fundador y responsable editorial de{" "}
                <strong>{SITE_DOMAIN}</strong>, domiciliado en <strong>{LEGAL_OWNER.address}</strong>.
                Esta página acredita con total claridad quién respalda esta publicación, el propósito
                honesto con el que desarrollamos cada guía de suelos y cómo puedes escribirme
                directamente.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a href={`mailto:${LEGAL_OWNER.email}`} className="btn text-base">
                  Escribir a {LEGAL_OWNER.email}
                </a>
                <Link href="/calculadora/" className="more text-white">
                  Probar la calculadora de pisos
                </Link>
              </div>
            </div>
          </header>

          <div className="grid gap-6 md:grid-cols-12">
            <article className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm md:col-span-7 sm:p-9">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Propósito Editorial de {SITE_DOMAIN}
              </span>
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                Por qué creamos esta guía especializada sobre instalación y renovación de tarimas y pisos
              </h2>
              <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
                Renovar el suelo de una vivienda, instalar un piso vinílico SPC en cocina o baño o
                montar una tarima de exterior suele tropezar con errores caros y evitables: calcular
                mal el desperdicio de cajas, colocar una base aislante demasiado blanda que rompe el
                clic, olvidar la junta de dilatación o comprar herramientas que astillan la capa
                decorativa desde el primer corte.
              </p>
              <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
                Lanzamos <strong>{SITE_DOMAIN}</strong> con un propósito cercano y práctico: ayudar
                a lectores y aficionados al bricolaje en España y Latinoamérica a calcular sus
                materiales con rigor y tomar decisiones de compra inteligentes gracias a guías
                técnicas claras, nuestra calculadora gratuita y comparativas honestas de productos
                reales disponibles en Amazon.
              </p>
            </article>

            <aside className="flex flex-col justify-between space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-[#f6eee9] p-7 md:col-span-5 sm:p-9">
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Transparencia y Contacto Directo
                </span>
                <h3 className="text-2xl font-black tracking-tight text-[#100d0c]">
                  ¿Tienes dudas o consultas?
                </h3>
                <p className="text-sm leading-relaxed text-[#100d0c]/82">
                  Si necesitas aclarar una duda técnica sobre tu proyecto de suelo, proponer una
                  comparativa o plantear cualquier consulta editorial o legal sobre {SITE_DOMAIN},
                  puedes escribirme directamente a mi correo:
                </p>
                <p className="pt-1">
                  <a
                    href={`mailto:${LEGAL_OWNER.email}`}
                    className="inline-flex items-center gap-2 font-mono text-sm font-black text-[#c8101a] underline decoration-2 underline-offset-4 hover:text-[#100d0c]"
                  >
                    {LEGAL_OWNER.email}
                  </a>
                </p>
              </div>

              <div className="rounded-2xl border border-[#100d0c]/10 bg-white p-4 text-xs leading-relaxed text-[#100d0c]/75">
                <strong>Compromiso AdSense y Amazon Afiliados:</strong> Todas las recomendaciones
                comerciales cumplen con el Acuerdo Operativo de Amazon Afiliados y las políticas de
                transparencia editorial de Google.
              </div>
            </aside>
          </div>

          <article className="space-y-5 rounded-[2.25rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-10">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
              Trayectoria Empresarial y Respaldo
            </span>
            <h2 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
              Trayectoria de Charlie Lingan y proyectos que respaldan esta publicación
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Detrás de cada herramienta digital y guía editorial que impulso existe experiencia real
              en comercio electrónico, gestión de marcas propias y atención al cliente desde Lima,
              Peru. Mi recorrido profesional incluye proyectos consolidados como{" "}
              <strong>You Minox</strong>, <strong>Venzzio</strong> y <strong>Proflimsa</strong>, que
              respaldan nuestra exigencia en calidad de información, rigor técnico y transparencia
              hacia cada lector.
            </p>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Si quieres conocer más sobre mi trabajo, mis proyectos digitales y mis publicaciones
              personales, puedes visitar mi sitio web oficial en{" "}
              <a
                href="https://charlielingan.com"
                className="font-black text-[#c8101a] underline decoration-2 underline-offset-4 hover:text-[#100d0c]"
              >
                charlielingan.com
              </a>
              .
            </p>

            <div className="grid gap-4 pt-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9] p-5">
                <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Referencia 01</p>
                <p className="mt-1.5 text-lg font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">
                  Marca y operación de comercio electrónico centrada en calidad de producto y
                  experiencia de usuario.
                </p>
              </div>
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9] p-5">
                <p className="font-mono text-xs font-bold uppercase text-[#0a2a9c]">Referencia 02</p>
                <p className="mt-1.5 text-lg font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">
                  Iniciativa comercial enfocada en desarrollo de producto, posicionamiento y venta
                  digital.
                </p>
              </div>
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9] p-5">
                <p className="font-mono text-xs font-bold uppercase text-[#7a4a00]">Referencia 03</p>
                <p className="mt-1.5 text-lg font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">
                  Empresa respaldada por gestión operativa constante y suministro confiable para
                  clientes profesionales.
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones | ${SITE_DOMAIN}`,
  description: `Condiciones de uso, propiedad intelectual y alcance técnico de la calculadora y guías publicadas en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TermsPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase text-[#7a4a00]">
          Condiciones de Uso
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Términos y Condiciones de Uso
        </h1>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          El acceso y uso del portal <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          ({LEGAL_OWNER.address} ·{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
            {LEGAL_OWNER.email}
          </a>
          ), implica la aceptación de estos términos.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">1. Carácter informativo de guías y calculadora</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          Las estimaciones de cajas, tablas, metros de rodapié, bases aislantes, rastreles y
          presupuestos de nuestra calculadora son cálculos técnicos orientativos basados en
          estándares de obra. Antes de comprar materiales definitivos o ejecutar trabajos en
          cubiertas, terrazas o suelos radiantes, verifica siempre la ficha oficial del fabricante y
          las medidas exactas in situ.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">2. Propiedad intelectual</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          Los textos, tablas comparativas, código de la calculadora, diseño e ilustraciones
          originales de {SITE_DOMAIN} están protegidos por derechos de autor. Queda prohibida su
          reproducción masiva o extracción automatizada sin autorización escrita del titular.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">3. Enlaces externos</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          {SITE_DOMAIN} enlaza a productos comercializados por terceros en Amazon. No vendemos
          directamente herramientas ni pavimentos ni gestionamos envíos, garantías o devoluciones de
          terceros.
        </p>
      </div>
      </div>
    </section>
  );
}

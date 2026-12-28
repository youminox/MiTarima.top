import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial | ${SITE_DOMAIN}`,
  description: `Cómo investigamos, comparamos y evaluamos herramientas de corte, bases aislantes, pisos vinílicos SPC, tarimas exteriores y productos de mantenimiento en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function AboutPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
            E-E-A-T · Metodología de Evaluación
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Sobre Nosotros y Cómo Evaluamos Cada Producto
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/82">
            {SITE_DOMAIN} es una guía técnica independiente en español dedicada a la planificación,
            instalación, nivelación y conservación de suelos laminados, vinílicos SPC, parquet y
            tarimas de exterior, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-white underline">
              {LEGAL_OWNER.name}
            </Link>
            .
          </p>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-10">
          <h2 className="text-2xl font-black text-[#100d0c]">
            Cómo investigamos y evaluamos los productos
          </h2>
          <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
            Cada comparativa comercial publicada en {SITE_DOMAIN} sigue un protocolo técnico de
            cuatro fases pensado para instaladores aficionados y propietarios que desean reformar
            sin malgastar presupuesto:
          </p>
          <ul className="space-y-3 text-[15.5px] leading-relaxed text-[#100d0c]/85">
            <li>
              <strong>1. Verificación de ficha técnica y normas europeas/internacionales:</strong>{" "}
              Revisamos clases de resistencia a la abrasión (EN 13329 AC3–AC6), resistencia a la
              compresión CS en kPa para mantas de vinilo SPC, conductividad térmica (R en m²K/W)
              para suelo radiante y capacidad real de corte en mm de cada guillotina o sierra.
            </li>
            <li>
              <strong>2. Contrastación de stock y valoraciones reales en Amazon España y USA/Latam:</strong>{" "}
              Analizamos modelos reales con código verificable (como Wolfcraft VLC 800, Arbiton
              Secura, Bosch GOP 18V-28, Huepar FL360G, Bona Spray Mop o Pattex SP101), destacando sus
              defectos documentados por usuarios además de sus ventajas.
            </li>
            <li>
              <strong>3. Enfoque práctico de ahorro y cero desperdicio:</strong> Integramos cada
              guía con nuestra{" "}
              <Link href="/calculadora/" className="font-black text-[#c8101a] underline">
                Calculadora de Pisos y Presupuesto
              </Link>{" "}
              para evitar comprar cajas de más o quedarse corto en el remate final.
            </li>
            <li>
              <strong>4. Independencia editorial:</strong> Nuestras recomendaciones no son
              patrocinadas por fabricantes. Nos financiamos mediante comisiones transparentes de
              Amazon Afiliados y Google AdSense sin coste adicional para el lector.
            </li>
          </ul>
          <p className="pt-2 text-sm text-[#100d0c]/75">
            Responsable editorial: <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.address}) ·{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

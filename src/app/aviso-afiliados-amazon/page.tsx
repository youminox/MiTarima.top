import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon | ${SITE_DOMAIN}`,
  description: `Divulgación oficial de participación en el Programa de Afiliados de Amazon EU (España) y Amazon Services LLC (USA/Latam) en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase text-[#c8101a]">
          Transparencia Comercial · Acuerdo Operativo Amazon
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Aviso de Afiliados de Amazon
        </h1>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          <strong>En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
        </p>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          El sitio web <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          (domiciliado en {LEGAL_OWNER.address}, correo electrónico{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
            {LEGAL_OWNER.email}
          </a>
          ), participa en el Programa de Afiliados de Amazon EU (Amazon.es, identificador{" "}
          <code>charlielingan-21</code>) y en el Programa de Afiliados de Amazon Services LLC
          (Amazon.com para Estados Unidos y Latinoamérica, identificador{" "}
          <code>charlielingan-20</code>).
        </p>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Cuando haces clic en un enlace comercial saliente hacia Amazon (debidamente marcado con{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code>) y realizas una compra, podemos percibir
          una comisión publicitaria. Esto <strong>nunca incrementa el precio</strong> que pagas en
          Amazon ni condiciona nuestras opiniones técnicas sobre herramientas, bases aislantes,
          suelos vinílicos o productos de mantenimiento.
        </p>
        <p className="text-sm text-[#100d0c]/75">
          Los precios, disponibilidad, gastos de envío y condiciones finales de cada producto son
          los vigentes en Amazon en el momento exacto de la consulta y pueden cambiar sin previo
          aviso. Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus
          filiales.
        </p>
      </div>
      </div>
    </section>
  );
}

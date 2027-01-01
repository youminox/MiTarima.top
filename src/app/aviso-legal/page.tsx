import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto | ${SITE_DOMAIN}`,
  description: `Datos identificativos del titular legal de ${SITE_DOMAIN}: ${LEGAL_OWNER.name}, domiciliado en ${LEGAL_OWNER.address}, correo ${LEGAL_OWNER.email}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function LegalNoticePage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase text-[#c8101a]">
          Identificación del Titular y Contacto
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Aviso Legal y Contacto
        </h1>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          En cumplimiento de los principios de transparencia digital, se informa que el dominio{" "}
          <strong>{SITE_DOMAIN}</strong> ({SITE_URL}) pertenece a:
        </p>
        <ul className="space-y-2 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-5 text-[15.5px] text-[#100d0c]/90">
          <li>
            <strong>Propietario y Responsable Editorial:</strong>{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
          </li>
          <li>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </li>
          <li>
            <strong>Correo Electrónico de Contacto:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
              {LEGAL_OWNER.email}
            </a>
          </li>
          <li>
            <strong>Finalidad del Sitio:</strong> Guía informativa, herramienta gratuita de cálculo
            de materiales y comparativas comerciales sobre pisos laminados, vinílicos SPC, parquet y
            tarimas exteriores monetizadas mediante Amazon Afiliados y Google AdSense.
          </li>
        </ul>
        <p className="text-sm leading-relaxed text-[#100d0c]/75">
          Para consultas editoriales, correcciones técnicas, derechos de autor o privacidad, escribe
          directamente a{" "}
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

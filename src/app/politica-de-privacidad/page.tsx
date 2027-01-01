import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad | ${SITE_DOMAIN}`,
  description: `Política de privacidad, uso de cookies, Google AdSense, Amazon Afiliados y chat en ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase text-[#0a2a9c]">
          Protección de Datos y Cookies
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Política de Privacidad
        </h1>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          El sitio web <strong>{SITE_DOMAIN}</strong> pertenece a{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>
          , domiciliado en <strong>{LEGAL_OWNER.address}</strong>, con correo electrónico de
          contacto{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">1. Datos recopilados</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          La navegación por {SITE_DOMAIN} y el uso de nuestra calculadora de suelos no requieren
          registro previo. Únicamente almacenamos de forma técnica en tu navegador tu preferencia de
          tienda Amazon (España o USA/Latam) y, si utilizas voluntariamente el chat de asesoría, el
          historial de la consulta para responder tus dudas y mejorar la calidad editorial del sitio.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">2. Publicidad de Google AdSense y Cookies</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          Utilizamos Google AdSense para mostrar anuncios relevantes. Proveedores terceros, incluido
          Google, emplean cookies para publicar anuncios basados en visitas anteriores del usuario a
          este u otros sitios web. Puedes gestionar o desactivar la publicidad personalizada en la
          configuración de anuncios de Google o desde las preferencias de cookies de tu navegador.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">3. Enlaces de Afiliados de Amazon</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          Al pulsar en un enlace hacia Amazon.es o Amazon.com, Amazon puede utilizar sus propias
          cookies para asignar la referencia de afiliado conforme a su propia política de privacidad.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">4. Derechos del usuario</h2>
        <p className="text-[15.5px] leading-relaxed text-[#100d0c]/85">
          Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por
          correo o chat escribiendo a{" "}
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

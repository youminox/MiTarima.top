import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center pt-28 pb-20">
      <div className="wrap max-w-xl text-center space-y-5">
        <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-xs font-bold uppercase text-white">
          Error 404
        </span>
        <h1 className="ravel-h text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="text-base text-[#100d0c]/75">
          La guía o categoría que buscas no existe o ha cambiado de dirección. Puedes volver a la
          portada o usar nuestra calculadora gratuita de pisos y tarimas.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link href="/" className="btn">
            Volver a Inicio
          </Link>
          <Link href="/calculadora/" className="more">
            Abrir Calculadora
          </Link>
        </div>
      </div>
    </section>
  );
}

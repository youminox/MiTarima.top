# MiTarima.top

Guía especializada en español sobre instalación y renovación de pisos laminados, vinílicos SPC, parquet y tarimas de exterior. Incluye una portada interactiva inspirada en **Ravel Scroll Film** adaptada al mundo de los pavimentos (escenario fijado por scroll a 60fps con curva monótona cúbica de Hermite, riel rotatorio con bobina de replanteo y trazo continuo carmesí SVG auto-dibujable), una **Calculadora Profesional de Tablas, Cajas, Zócalos, Base Aislante, Rastreles, Desperdicio y Presupuesto** y **300 artículos SEO únicos** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Calculadora de Pisos y Materiales (`/calculadora/` y Home `#calculadora`):** soporta 6 sistemas (Laminado AC4/AC5, Vinílico SPC Clic, Losetas Autoadhesivas, Parquet Multicapa/Espiga, Tarima Exterior Composite WPC con rastreles/grapas/plots y Baldosas Exterior Clic 30×30 cm), múltiples estancias / formas en L, descuento de islas/armarios, merma automática por patrón (recto `+7%`, diagonal `+12%`, espiga `+15%`, paredes torcidas `+3%`), cálculo de zócalos + cartuchos de polímero MS y presupuesto editable en `€` / `USD`.
- **300 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **160 artículos transaccionales** (`16 top-ranking`, `72 single-product`, `32 product-type`, `16 brand`, `24 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras honestos y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **140 artículos informativos** enfocados en tendencias de Google Trends (SPC impermeable, acabado ultramate EIR, espiga media-larga, lamas XXL, suelo radiante, WPC coextruido sobre plots, nivelación de soleras y mantenimiento) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberándose automáticamente a **2 artículos diarios (60/mes = 20% mensual)** durante 120 días en orden Round-Robin entre los 8 clusters.
- **Chat IA en Español (`gpt-4o-mini`):** conectado a Supabase (`mitarima-chat`) y gestionable desde `charlielingan.com/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads oficial (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (300 artículos, 20 WebP `< 100 KB`, Amazon, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).

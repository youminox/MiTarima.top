export const SITE_DOMAIN = "MiTarima.top";
export const SITE_NAME = "Mi Tarima";
export const SITE_URL = "https://mitarima.top";
export const SITE_TAGLINE =
  "Guía de Pisos Laminados, Vinílicos SPC, Parquet, Tarima Exterior y Calculadora de Materiales";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "herramientas-corte-tarima",
    name: "Herramientas de Corte para Tarima, SPC y Jambas",
    shortName: "Herramientas de Corte",
    icon: "🪚",
    badge: "Wolfcraft LC 600 / VLC 800 / VLC 1000 · Mantistol · Bosch GOP & T101BR · DeWalt",
    accent: "#c8101a",
    description:
      "Guillotinas manuales sin polvo, multiherramientas oscilantes para rebajar marcos de puertas, ingletadoras telescópicas, sierras caladoras y hojas de dentado inverso para cortar laminados y vinílicos sin astillar.",
    seoTitle: "Herramientas de Corte para Tarima Flotante y Suelo Laminado (Guillotinas, Sierras, Bosch)",
    seoDescription:
      "Compara guillotinas Wolfcraft LC 600, VLC 800, VLC 1000, Mantistol TC330, multiherramientas Bosch GOP y DeWalt, ingletadoras Einhell y hojas T101BR en Amazon.",
  },
  {
    id: "kits-instalacion-montaje",
    name: "Kits de Instalación, Ensamblaje, Trazado y Ergonomía",
    shortName: "Kits y Montaje",
    icon: "🧰",
    badge: "Wolfcraft 6931000 / 6945000 / 6948200 · Roberts 10-55 · Bessey AV2 · ToughBuilt",
    accent: "#7a4a00",
    description:
      "Sets completos de instalación con barra tiradora, taco de impacto y cuñas, copiadores de contornos para tuberías, cajas de ingletes con falsa escuadra, rodillos para vinilo y rodilleras de gel profesionales.",
    seoTitle: "Kits de Instalación de Tarima Flotante, Copiadores de Contornos y Rodilleras de Gel",
    seoDescription:
      "Analizamos kits Wolfcraft 6931000 y 6945000, Roberts 10-55, espaciadores Bessey AV2, copiadores de contornos, rodillos Roberts y rodilleras ToughBuilt y NoCry.",
  },
  {
    id: "nivelacion-humedad-soporte",
    name: "Nivelación, Medición de Humedad y Preparación de Soleras",
    shortName: "Nivelación y Humedad",
    icon: "📐",
    badge: "Bosch UniversalHumid · Klein ET140 · Brennenstuhl MD · Huepar FL360G · DeWalt · Sika",
    accent: "#0a2a9c",
    description:
      "Higrómetros digitales con y sin pines para madera y hormigón, niveles láser verdes 360° rasantes de suelo, imprimaciones consolidantes, morteros autonivelantes y guías para corregir desniveles.",
    seoTitle: "Medidores de Humedad, Niveles Láser 360° y Nivelación de Soleras para Tarima",
    seoDescription:
      "Compara Bosch UniversalHumid, Klein Tools ET140, Brennenstuhl MD, niveles láser Huepar FL360G/S04CG, DeWalt DW088, Stanley FatMax e imprimaciones Sika.",
  },
  {
    id: "bases-aislantes-acustica",
    name: "Bases Aislantes, Acústica, Suelo Radiante y Barreras de Vapor",
    shortName: "Bases Aislantes",
    icon: "🧱",
    badge: "Arbiton Secura XPS · Arbiton Multiprotec SPC & 1000 · QuietWalk · Roberts AirGuard · Corcho",
    accent: "#0a2a9c",
    description:
      "Análisis técnico de planchas XPS niveladoras, mantas de alta densidad > 200-400 kPa para vinílico SPC clic, bases de baja resistencia térmica para suelo radiante, corcho acústico y cintas barrera de vapor.",
    seoTitle: "Bases Aislantes para Tarima Flotante, Suelo Vinílico SPC y Suelo Radiante",
    seoDescription:
      "Compara Arbiton Secura Extra Aquastop 5mm, Multiprotec Vinyl Click y 1000, QuietWalk Plus, Roberts AirGuard, Cezar XPS y corcho natural en Amazon.",
  },
  {
    id: "suelos-vinilicos-laminados",
    name: "Pisos Vinílicos SPC, Losetas Autoadhesivas y Tendencias de Diseño",
    shortName: "Vinílicos y Diseño",
    icon: "🏡",
    badge: "Gerflor Senso · FloorPops · d-c-fix · Achim Nexus · Art3d · VEVOR SPC · Espiga & EIR",
    accent: "#c8101a",
    description:
      "Comparativas de losetas y lamas vinílicas autoadhesivas y SPC clic disponibles en Amazon, junto a las tendencias en interiorismo: acabados ultramate EIR, roble miel, lamas XXL y espiga media-larga.",
    seoTitle: "Suelos Vinílicos Autoadhesivos, Lamas SPC Clic y Tendencias en Pisos Laminados",
    seoDescription:
      "Descubre las mejores losetas Gerflor Senso, FloorPops, d-c-fix, Achim Nexus, Art3d y lamas SPC VEVOR, más guías de diseño en espiga, baños y cocinas.",
  },
  {
    id: "tarima-exterior-deck",
    name: "Tarimas de Exterior WPC, Baldosas Clic y Fijación Oculta",
    shortName: "Tarima Exterior",
    icon: "🌿",
    badge: "Casaria WPC · Deuba Acacia · Yaheetech · Camo Marksman · SPAX-D Inox · Jouplast · Xylazel",
    accent: "#7a4a00",
    description:
      "Baldosas modulares 30x30 cm en composite WPC y madera de acacia FSC, sistemas de fijación lateral oculta, tornillería inox A2/A4, plots regulables sobre cubierta y aceites protectores UV para terrazas y piscinas.",
    seoTitle: "Tarimas de Exterior Composite WPC, Baldosas 30x30 Clic, Plots y Aceites de Teca",
    seoDescription:
      "Compara baldosas Casaria WPC, Deuba y Yaheetech Acacia, sistema Camo Marksman Pro, tornillos SPAX-D, plots Jouplast y aceite de teca Xylazel en Amazon.",
  },
  {
    id: "rodapies-perfiles-adhesivos",
    name: "Rodapiés, Zócalos, Perfiles de Transición y Adhesivos Polímero MS",
    shortName: "Zócalos y Adhesivos",
    icon: "📏",
    badge: "Pattex SP101 & High Tack · Sikaflex-11 FC · Soudal Fix All · Bona R848T · Cezar PVC · Jorgensen",
    accent: "#9e3315",
    description:
      "Rodapiés de PVC con pasacables, MDF hidrófugo, perfiles de transición y desnivel en aluminio, cizallas multiángulo para junquillos y los adhesivos híbridos de polímero MS que no se despegan del gotelé.",
    seoTitle: "Rodapiés PVC Pasacables, Perfiles de Transición y Adhesivos Polímero MS para Zócalos",
    seoDescription:
      "Analizamos Pattex SP101, No Más Clavos High Tack, Sikaflex-11 FC Purform, Soudal Fix All, masillas parquet, zócalos Cezar y cizallas Jorgensen en Amazon.",
  },
  {
    id: "mantenimiento-reparacion-parquet",
    name: "Limpieza, Barnices, Aceites, Cera Fundida y Protección de Parquet",
    shortName: "Mantenimiento y Cera",
    icon: "✨",
    badge: "Bona Spray Mop & Traffic HD · Osmo Polyx-Oil · Rubio Monocoat · Picobello · Edding 8902 · Ruedas PU",
    accent: "#100d0c",
    description:
      "Mopas pulverizadoras pH neutro, barnices poliuretano al agua, aceites-cera duros microporosos, kits de reparación con cera fundida para golpes profundos, ruedas de poliuretano para sillas y solución de averías.",
    seoTitle: "Limpieza, Reparación con Cera Fundida, Barnices y Aceites para Parquet y Tarima",
    seoDescription:
      "Compara Bona Spray Mop y Traffic HD, Osmo Polyx-Oil, Rubio Monocoat 2C, Picobello G309, Edding 8902, HG, ruedas de goma para sillas y fieltros Adsamm.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}

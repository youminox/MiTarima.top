#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiTarima.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `mitarima-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mitarima-images";
const TOKEN = process.env.MITARIMA_IMG_TOKEN || "mitarima-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm low-angle floor-level perspective looking along freshly fitted oak planks and precision cutting tool",
  "50mm editorial close-up with shallow depth of field showing clean click-lock plank joints and tool mechanics",
  "three-quarter elevated renovation view across sunlit living room subfloor and neatly staged installation gear",
  "45-degree diagonal overhead workshop flat-lay on raw brushed oak planks and mineral underlayment",
  "85mm tight macro framing highlighting matte synchronized wood grain, brushed aluminum profile, and sealants",
  "wide horizontal architectural view across modern apartment renovation with crisp white skirting boards",
  "eye-level craftsman angle beside doorway jamb being trimmed cleanly for floating floor clearance",
  "angled outdoor terrace perspective showing composite WPC decking tiles and stainless hidden clips",
  "clean side-profile studio angle showcasing green 360-degree floor laser beam across leveled screed",
  "top-down editorial view capturing wood wax repair blocks, melting iron, and satin hardwood finish",
];

const LIGHTINGS = [
  "crisp morning sunlight streaming through tall balcony windows casting soft architectural shadows",
  "bright overcast Scandinavian daylight highlighting ultramate wood texture with zero harsh glare",
  "warm late-afternoon golden sunbeams grazing natural oak herringbone grain and brass accents",
  "clean neutral architectural studio softbox lighting emphasizing anodized metal and foam density",
  "natural outdoor terrace daylight with soft coastal sky reflections on wet-resistant WPC decking",
  "balanced interior renovation daylight combining skylight diffusion with subtle warm timber glow",
  "raking side window light revealing crisp micro-bevel plank joints and spotless satin parquet sheen",
];

const SETTINGS = [
  "sunlit modern Madrid apartment living room undergoing clean laminate flooring renovation",
  "bright open-plan kitchen and dining area with waterproof rigid SPC vinyl planks being clicked into place",
  "contemporary Mediterranean balcony terrace upgraded with interlocking composite WPC decking tiles",
  "classic European residence hallway with natural oak herringbone parquet and tall white skirting",
  "minimalist Nordic studio bedroom with freshly unrolled acoustic XPS underlayment and moisture barrier",
  "renovated home office corner with warm satin walnut parquet and soft polyurethane chair casters",
  "modern bathroom floor renovation showcasing seamless stone-look peel-and-stick vinyl tiles",
  "clean carpentry staging area next to wooden doorframe with leveled concrete screed and moisture meter",
  "covered outdoor porch deck featuring warm acacia wood tiles and freshly oiled tropical timber grain",
  "airy architectural loft interior with seamless oak-to-ceramic aluminum transition strip",
];

const PALETTES = [
  "warm honey oak, matte charcoal steel, crisp gallery white, subtle crimson tool accent",
  "cool slate concrete, deep cobalt waterproof membrane, natural pale birch, brushed aluminum",
  "rich walnut brown, warm ochre brass, soft plaster cream, satin ebony",
  "weathered teak wood, anthracite composite grey, Mediterranean terracotta, stainless silver",
  "pale Nordic ash, translucent emerald laser line, crisp white skirting, graphite grey",
  "warm greige oak, matte copper hardware, natural cork tan, clean alabaster",
  "smoked oak, cobalt blue underlayment trim, brushed steel, warm travertine",
  "golden maple, deep pine shadow, satin pewter, soft neutral linen",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, indexOffset) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return true;
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`);
  }

  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`Refusing image generation for non-required item: ${item.slug}`);
  }

  const used = loadUsedPrompts();
  const angle = CAMERA_ANGLES[indexOffset % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(indexOffset * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(indexOffset * 2 + 1) % SETTINGS.length];
  const palette = PALETTES[(indexOffset * 5 + 2) % PALETTES.length];
  const subject = item.uniqueVisualBrief || item.title;

  const prompt = `${subject}. Setting: ${setting}. Camera: ${angle}. Lighting: ${lighting}. Color palette: ${palette}. Real-world editorial interior/exterior flooring photography, crisp focus, natural textures, zero text or logos.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] Calling mitarima-images for ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mitarima-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt, size: "landscape" }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API failed for ${item.slug}: HTTP ${res.status} ${JSON.stringify(data).slice(0, 300)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const stats = await compressUnderLimit(rawBuf, outPath);
  if (stats.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100KB (${stats.bytes} bytes)`);
  }

  const entry = {
    slug: item.slug,
    cluster: item.cluster,
    subject,
    setting,
    cameraAngle: angle,
    lighting,
    palette,
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    quality: stats.quality,
    model: "gpt-image-2.5-flare",
    createdAt: new Date().toISOString(),
  };
  const filtered = used.filter((u) => u.slug !== item.slug);
  filtered.push(entry);
  saveUsedPrompts(filtered);

  console.log(
    `[OK] ${item.slug}.webp -> ${(stats.bytes / 1024).toFixed(1)} KB (${stats.width}x${stats.height}, q=${stats.quality})`
  );
  return true;
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);

  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${required.length} requiresImage items (> ${MAX_TOTAL_IMAGES} hard cap)`);
  }

  if (args.includes("--all-required")) {
    for (let i = 0; i < required.length; i++) {
      await generateOne(required[i], i);
    }
    console.log(`\nDONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images ready (< 100 KB each).`);
    return;
  }

  const slugIdx = args.indexOf("--slug");
  if (slugIdx !== -1 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const idx = required.findIndex((r) => r.slug === slug);
    if (idx === -1) {
      throw new Error(`Slug "${slug}" is not a requiresImage transactional article.`);
    }
    await generateOne(required[idx], idx);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --all-required | --slug <slug>");
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message || err);
  process.exit(1);
});

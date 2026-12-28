#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json DTOs from src/content/articles/*.json
 * to keep server-only listing lookups fast and avoid ever leaking full article bodies to client bundles.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const OUT_FILE = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

function extractWords(a) {
  const parts = [];
  if (a.title) parts.push(a.title);
  if (a.directAnswer) parts.push(a.directAnswer);
  if (a.comparisonTable) {
    parts.push(...(a.comparisonTable.headers || []));
    for (const r of a.comparisonTable.rows || []) parts.push(...r);
  }
  for (const p of a.products || []) {
    parts.push(p.name, p.bestFor, p.analysis, ...(p.keySpecs || []), ...(p.pros || []), ...(p.cons || []));
  }
  for (const s of a.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table) {
      parts.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  if (a.buyersGuide) parts.push(a.buyersGuide.heading, ...(a.buyersGuide.paragraphs || []));
  for (const f of a.faqs || []) parts.push(f.question, f.answer);
  const clean = parts.filter(Boolean).join(" ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return clean ? clean.split(" ").length : 0;
}

function validWebp(imgPath) {
  if (!imgPath || typeof imgPath !== "string") return false;
  const abs = path.join(PUBLIC_DIR, imgPath.replace(/^\/+/, ""));
  if (!fs.existsSync(abs)) return false;
  const sz = fs.statSync(abs).size;
  return sz > 0 && sz < MAX_IMAGE_BYTES;
}

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const index = [];
for (const file of files) {
  const fp = path.join(ARTICLES_DIR, file);
  const a = JSON.parse(fs.readFileSync(fp, "utf8"));
  const words = extractWords(a);
  const img = a.type === "transactional" && a.requiresImage && validWebp(a.image) ? a.image : null;
  const releaseAt = a.releaseAt || a.publishedAt || "2026-12-28";
  index.push({
    slug: a.slug,
    type: a.type,
    transactionalSubtype: a.type === "transactional" ? a.transactionalSubtype || "top-ranking" : null,
    cluster: a.cluster,
    title: a.title,
    metaDescription: a.metaDescription,
    primaryKeyword: a.primaryKeyword || a.title,
    wordCount: words,
    requiresImage: Boolean(a.requiresImage && img),
    image: img,
    imageWidth: img ? a.imageWidth || 840 : null,
    imageHeight: img ? a.imageHeight || 560 : null,
    imageAlt: img ? a.imageAlt || a.title : null,
    readTime: a.readTime || `${Math.max(4, Math.ceil(words / 210))} min de lectura`,
    seoStatus: a.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt,
    publishedAt: a.publishedAt || releaseAt,
    updatedAt: a.updatedAt || releaseAt,
  });
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);

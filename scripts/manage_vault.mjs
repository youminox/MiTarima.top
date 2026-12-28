#!/usr/bin/env node
/**
 * ISR Drip Vault Manager for MiTarima.top
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const todayIso = new Date().toISOString().slice(0, 10);

function isPublished(item) {
  if (item.seoStatus === "indexed") return true;
  if (item.seoStatus === "vault" && item.releaseAt && todayIso >= item.releaseAt) return true;
  return false;
}

const cmd = process.argv[2] || "status";
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

if (cmd === "status") {
  const active = plan.filter(isPublished);
  const vault = plan.filter((p) => !isPublished(p));
  const byMonth = new Map();
  for (const v of vault) {
    const m = (v.releaseAt || "unknown").slice(0, 7);
    byMonth.set(m, (byMonth.get(m) || 0) + 1);
  }
  console.log(`=== VAULT STATUS (MiTarima.top · ${todayIso}) ===`);
  console.log(`Total plan: ${plan.length} | Active today: ${active.length} | In Vault: ${vault.length}`);
  console.log("Scheduled releases by month:");
  for (const [m, count] of [...byMonth.entries()].sort()) {
    console.log(`  ${m}: ${count} articles`);
  }
} else if (cmd === "release") {
  const idxCount = process.argv.indexOf("--count");
  const count = idxCount !== -1 ? Number(process.argv[idxCount + 1]) : 5;
  if (!Number.isInteger(count) || count < 1) {
    console.error("Invalid --count");
    process.exit(1);
  }
  const pendingVault = plan
    .filter((p) => !isPublished(p))
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of pendingVault) {
    item.seoStatus = "indexed";
    item.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }
  const lines = ["["];
  plan.forEach((item, idx) => {
    lines.push("  " + JSON.stringify(item) + (idx < plan.length - 1 ? "," : ""));
  });
  lines.push("]");
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
  console.log(`Manually released ${pendingVault.length} vault articles to ${todayIso}. Run scripts/rebuild-article-index.mjs next.`);
} else {
  console.log("Usage: node scripts/manage_vault.mjs status | release --count N");
}

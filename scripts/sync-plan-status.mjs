#!/usr/bin/env node
/**
 * Updates status: "completed" | "pending" in data/seo-plan.json based on src/content/articles/*.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const existing = new Set(
  fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : []
);

let completed = 0;
let pending = 0;
for (const item of plan) {
  if (existing.has(item.slug)) {
    item.status = "completed";
    completed++;
  } else {
    item.status = "pending";
    pending++;
  }
}

const lines = ["["];
plan.forEach((item, idx) => {
  const comma = idx < plan.length - 1 ? "," : "";
  lines.push("  " + JSON.stringify(item) + comma);
});
lines.push("]");
fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
console.log(`Synced data/seo-plan.json -> completed: ${completed}/${plan.length} | pending: ${pending}`);

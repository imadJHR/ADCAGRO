import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

/*
 * P4.1 — Diagnostic for the Arabic mobile LCP gap.
 *
 * Replays the measured mobile profile with every woff2 blocked. No app code
 * is touched: this isolates the cost of the extra Arabic font payload inside
 * the Lighthouse lantern simulation.
 */

const root = process.cwd();
const out = path.join(root, "docs/perf-evidence/p4-1/lighthouse/font-diagnostic");
fs.mkdirSync(out, { recursive: true });
const cli = path.join(root, "node_modules/lighthouse/cli/index.js");
const base = process.env.ADC_TEST_URL || "http://localhost:3000";

const read = (file) => {
  const report = JSON.parse(fs.readFileSync(file, "utf8"));
  const m = report.audits.metrics.details.items[0];
  const items = report.audits["network-requests"].details.items;
  return {
    performance: Math.round(report.categories.performance.score * 100),
    fcp: Math.round(m.firstContentfulPaint),
    lcp: Math.round(m.largestContentfulPaint),
    tbt: Math.round(m.totalBlockingTime),
    lcpLoadDelay: Math.round(m.lcpLoadDelay ?? 0),
    requests: items.length,
    transferKb: Math.round(items.reduce((sum, item) => sum + (item.transferSize ?? 0), 0) / 1024),
  };
};

const rows = [];
for (const locale of ["ar", "en"]) {
  for (let index = 1; index <= 3; index += 1) {
    const file = path.join(out, `${locale}-mobile-no-woff2-${index}.json`);
    const child = spawnSync(process.execPath, [
      cli,
      base + (locale === "ar" ? "/" : "/en"),
      "--output=json",
      `--output-path=${file}`,
      "--only-categories=performance",
      "--quiet",
      "--blocked-url-patterns=*woff2*",
      "--chrome-flags=--headless=new --no-first-run --no-default-browser-check",
    ], { cwd: root, stdio: "ignore" });
    if (child.status !== 0 || !fs.existsSync(file)) {
      console.log(`[fail] ${locale}-${index}`);
      rows.push({ locale, index, error: child.status });
      continue;
    }
    const metrics = read(file);
    rows.push({ locale, index, ...metrics });
    console.log(`[ok] ${locale}-${index} perf=${metrics.performance} lcp=${metrics.lcp} requests=${metrics.requests} ko=${metrics.transferKb}`);
  }
}

fs.writeFileSync(path.join(out, "runs.json"), JSON.stringify({ note: "All .woff2 blocked via --blocked-url-patterns, same mobile profile as the main matrix", rows }, null, 2));
if (rows.some((row) => row.error)) process.exitCode = 1;

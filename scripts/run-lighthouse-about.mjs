import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";

/*
 * C1 — Lighthouse for the corporate About page.
 * Same protocol as the homepage evidence: Lighthouse defaults (mobile 412x823
 * DPR 1.75 / desktop preset 1350x940), simulate throttling, performance only.
 */

const root = process.cwd();
const out = path.join(root, "docs/perf-evidence/c1/lighthouse");
fs.mkdirSync(out, { recursive: true });

const cli = path.join(root, "node_modules/lighthouse/cli/index.js");
const base = process.env.ADC_TEST_URL || "http://localhost:3000";

const runs = [];
for (const locale of ["ar", "en"]) {
  for (const form of ["mobile", "desktop"]) {
    for (let index = 1; index <= 3; index += 1) {
      runs.push({
        id: `${locale}-${form}-${index}`,
        locale,
        form,
        index,
        url: base + (locale === "ar" ? "/about" : "/en/about"),
        file: path.join(out, `${locale}-${form}-${index}.json`),
      });
    }
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sampleCpu = async () => {
  const before = os.cpus();
  await sleep(500);
  const after = os.cpus();
  let idle = 0;
  let total = 0;
  after.forEach((cpu, index) => {
    const start = before[index].times;
    for (const key of Object.keys(cpu.times)) total += cpu.times[key] - start[key];
    idle += cpu.times.idle - start.idle;
  });
  return Math.round(100 * (1 - idle / total));
};

const extract = (file) => {
  const report = JSON.parse(fs.readFileSync(file, "utf8"));
  const audit = (id) => report.audits[id]?.numericValue ?? null;
  const items = report.audits["network-requests"]?.details?.items ?? [];
  return {
    performance: Math.round((report.categories.performance.score ?? 0) * 100),
    fcp: Math.round(audit("first-contentful-paint") ?? 0),
    lcp: Math.round(audit("largest-contentful-paint") ?? 0),
    tbt: Math.round(audit("total-blocking-time") ?? 0),
    cls: Math.round((audit("cumulative-layout-shift") ?? 0) * 10000) / 10000,
    si: Math.round(audit("speed-index") ?? 0),
    tti: Math.round(audit("interactive") ?? 0),
    transferKb: Math.round(items.reduce((sum, item) => sum + (item.transferSize ?? 0), 0) / 1024),
    requests: items.length,
    mainThread: Math.round(audit("mainthread-work-breakdown") ?? 0),
    runWarnings: report.runWarnings ?? [],
    lcpElement: report.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.nodeLabel ?? null,
  };
};

const results = [];
const startedAt = new Date().toISOString();

// Discarded warm-up.
{
  const warm = path.join(out, "warmup.json");
  spawnSync(process.execPath, [cli, base + "/about", "--output=json", `--output-path=${warm}`,
    "--only-categories=performance", "--quiet",
    "--chrome-flags=--headless=new --no-first-run --no-default-browser-check"], { stdio: "ignore" });
  fs.rmSync(warm, { force: true });
}

for (const run of runs) {
  const cpu = await sampleCpu();
  const freeGb = Math.round((os.freemem() / 1024 ** 3) * 10) / 10;
  const args = [
    cli,
    run.url,
    "--output=json",
    `--output-path=${run.file}`,
    "--only-categories=performance",
    "--quiet",
    "--chrome-flags=--headless=new --no-first-run --no-default-browser-check",
  ];
  if (run.form === "desktop") args.push("--preset=desktop");

  const began = Date.now();
  const child = spawnSync(process.execPath, args, { cwd: root, stdio: "ignore" });
  const durationMs = Date.now() - began;

  if (child.status !== 0 || !fs.existsSync(run.file)) {
    console.log(`[fail] ${run.id} status=${child.status}`);
    results.push({ ...run, error: `lighthouse exit ${child.status}` });
    continue;
  }

  const metrics = extract(run.file);
  results.push({ id: run.id, locale: run.locale, form: run.form, index: run.index, cpuBefore: cpu, freeGb, durationMs, metrics });
  console.log(`[ok] ${run.id} perf=${metrics.performance} lcp=${metrics.lcp} tbt=${metrics.tbt} ko=${metrics.transferKb} cpu=${cpu}% ${Math.round(durationMs / 1000)}s`);
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
};

const summary = { protocol: "Lighthouse 13.6.0 defaults, simulate, performance only", startedAt, finishedAt: new Date().toISOString(), runs: results, medians: {} };
for (const locale of ["ar", "en"]) {
  for (const form of ["mobile", "desktop"]) {
    const group = results.filter((run) => run.locale === locale && run.form === form && run.metrics);
    const values = (key) => group.map((run) => run.metrics[key]);
    summary.medians[`${locale}-${form}`] = {
      runs: group.length,
      performance: median(values("performance")),
      fcp: median(values("fcp")),
      lcp: median(values("lcp")),
      tbt: median(values("tbt")),
      si: median(values("si")),
      tti: median(values("tti")),
      transferKb: median(values("transferKb")),
      mainThread: median(values("mainThread")),
      cls: median(values("cls").map((value) => Math.round(value * 10000))) / 10000,
      range: {
        performance: [Math.min(...values("performance")), Math.max(...values("performance"))],
        lcp: [Math.min(...values("lcp")), Math.max(...values("lcp"))],
        tbt: [Math.min(...values("tbt")), Math.max(...values("tbt"))],
      },
      lcpElement: group[0]?.metrics.lcpElement ?? null,
    };
  }
}

fs.writeFileSync(path.join(out, "runs.json"), JSON.stringify(summary, null, 2));
console.log("DONE", JSON.stringify(summary.medians, null, 2));
if (results.some((run) => run.error)) process.exitCode = 1;

import fs from "node:fs";
import path from "node:path";

/*
 * P4.1 — Before/after comparison.
 *
 * Uses the raw Lighthouse JSON already committed for the pre-optimisation
 * baseline and the P3 finals, plus the P4 summary and the fresh P4.1 matrix,
 * so every number in the report can be traced to a file.
 */

const root = process.cwd();
const evidence = path.join(root, "docs/perf-evidence");
const out = path.join(evidence, "p4-1/comparison.json");

const read = (file) => JSON.parse(fs.readFileSync(path.join(evidence, file), "utf8"));

const metricsOf = (report) => {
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
    mainThread: Math.round(audit("mainthread-work-breakdown") ?? 0),
    bootup: Math.round(audit("bootup-time") ?? 0),
    requests: items.length,
    lcpLoadDelay: Math.round(report.audits.metrics?.details?.items?.[0]?.lcpLoadDelay ?? 0),
    observedLcp: Math.round(report.audits.metrics?.details?.items?.[0]?.observedLargestContentfulPaint ?? 0),
  };
};

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
};

const medianDecimal = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round(((sorted[middle - 1] + sorted[middle]) / 2) * 10000) / 10000;
};

const summarise = (runs) => {
  const keys = ["performance", "fcp", "lcp", "tbt", "si", "tti", "transferKb", "mainThread", "bootup", "lcpLoadDelay", "observedLcp"];
  const summary = { runs: runs.length };
  for (const key of keys) summary[key] = median(runs.map((run) => run[key]));
  summary.cls = medianDecimal(runs.map((run) => run.cls));
  summary.range = {
    performance: [Math.min(...runs.map((r) => r.performance)), Math.max(...runs.map((r) => r.performance))],
    lcp: [Math.min(...runs.map((r) => r.lcp)), Math.max(...runs.map((r) => r.lcp))],
    tbt: [Math.min(...runs.map((r) => r.tbt)), Math.max(...runs.map((r) => r.tbt))],
  };
  return summary;
};

const sets = {
  baseline: {
    "ar-mobile": [metricsOf(read("baseline-ar-mobile.json"))],
    "en-mobile": [metricsOf(read("baseline-en-mobile.json"))],
    "ar-desktop": [metricsOf(read("baseline-ar-desktop.json"))],
  },
  p3: {
    "ar-mobile": ["final-ar-mobile-run1.json", "final-ar-mobile-run2.json", "final-ar-mobile-run3.json"].map((file) => metricsOf(read(file))),
    "en-mobile": ["final-en-mobile-run1.json", "final-en-mobile-run2.json", "final-en-mobile-run3.json"].map((file) => metricsOf(read(file))),
    "ar-desktop": [metricsOf(read("final-ar-desktop.json"))],
    "en-desktop": [metricsOf(read("final-en-desktop.json"))],
  },
};

const p4 = JSON.parse(fs.readFileSync(path.join(evidence, "p4/lighthouse-summary.json"), "utf8"));
const p41 = JSON.parse(fs.readFileSync(path.join(evidence, "p4-1/lighthouse/runs.json"), "utf8"));

const comparison = {
  generatedAt: new Date().toISOString(),
  protocol: p41.protocol,
  hostLoad: {
    p41MedianCpuPercent: median(p41.runs.filter((run) => run.metrics).map((run) => run.cpuBefore)),
    p41Runs: p41.runs.filter((run) => run.metrics).length,
  },
  p41: p41.medians,
  p4: { ar: p4.medians.after.ar, en: p4.medians.after.en, runs: { ar: p4.after.ar.length, en: p4.after.en.length }, hostLoadPercent: p4.hostLoadPercentAtFinalRuns },
  p3: {},
  baseline: {},
};

for (const [form, groups] of Object.entries(sets)) {
  comparison[form === "p3" ? "p3" : "baseline"] = {};
  for (const [key, runs] of Object.entries(groups)) {
    comparison[form === "p3" ? "p3" : "baseline"][key] = summarise(runs);
  }
}

fs.writeFileSync(out, JSON.stringify(comparison, null, 2));
console.log(JSON.stringify(comparison, null, 2));

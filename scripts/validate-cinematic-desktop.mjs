import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/*
 * P4.1 — Desktop cinematic continuity check.
 *
 * Walks the pinned cinematic stage at 1 366 and 1 920 px, captures a frame at
 * every progress step, then measures each frame's luminance to prove the
 * stage never collapses to a black surface and that the chapter fades stay
 * continuous (no hard cut between consecutive steps).
 */

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/p4-1/cinematic");
await fs.mkdir(out, { recursive: true });

const PROFILES = [
  { name: "1366", viewport: { width: 1366, height: 768 } },
  { name: "1920", viewport: { width: 1920, height: 1080 } },
];

const STEPS_1366 = [0, 0.1, 0.2, 0.3, 0.33, 0.36, 0.4, 0.5, 0.6, 0.66, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const STEPS_1920 = [0, 0.3, 0.33, 0.4, 0.5, 0.66, 0.72, 0.8, 0.88, 1];

const toGrey = async (file) => {
  const { data, info } = await sharp(file)
    .resize({ width: 240 })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < data.length; i += 1) {
    const v = data[i];
    sum += v;
    sumSq += v * v;
  }
  const count = data.length;
  const mean = sum / count;
  return {
    mean: Math.round(mean * 100) / 100,
    stdDev: Math.round(Math.sqrt(Math.max(0, sumSq / count - mean * mean)) * 100) / 100,
    pixels: data,
    width: info.width,
    height: info.height,
  };
};

const meanAbsDiff = (a, b) => {
  if (!a || !b || a.length !== b.length) return null;
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) sum += Math.abs(a[i] - b[i]);
  return Math.round((sum / a.length) * 100) / 100;
};

const browser = await chromium.launch({ headless: true });
const records = [];
let failed = false;

try {
  for (const profile of PROFILES) {
    const record = { profile: profile.name, checks: [], steps: [], console: [] };
    const context = await browser.newContext({ viewport: profile.viewport, locale: "ar-MA" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") record.console.push(message.text());
    });

    try {
      await page.goto(base + "/", { waitUntil: "load", timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1000);

      const range = await page.evaluate(() => {
        const spacer = document.querySelector(".pin-spacer-adc-master-cinematic");
        const stage = document.querySelector(".is-cinematic");
        if (!spacer || !stage) return null;
        const start = spacer.getBoundingClientRect().top + window.scrollY;
        const pinDistance = spacer.offsetHeight - stage.offsetHeight;
        return { start, end: start + pinDistance, stageHeight: stage.offsetHeight, pinDistance };
      });
      record.stage = range;
      if (!range) throw new Error("cinematic ScrollTrigger not found");

      const steps = profile.name === "1366" ? STEPS_1366 : STEPS_1920;
      let previous = null;

      for (const progress of steps) {
        const scrollTop = range.start + (range.end - range.start) * progress;
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), scrollTop);
        await page.waitForTimeout(700);

        const file = path.join(out, `${profile.name}-p${String(Math.round(progress * 100)).padStart(3, "0")}.jpg`);
        await page.screenshot({ path: file, type: "jpeg", quality: 80 });

        const grey = await toGrey(file);
        const state = await page.evaluate(() => {
          const videoState = (videoSel, posterSel) => {
            const video = document.querySelector(videoSel);
            const poster = document.querySelector(posterSel);
            return {
              opacity: video ? Number.parseFloat(getComputedStyle(video).opacity) : null,
              currentTime: video && Number.isFinite(video.currentTime) ? Math.round(video.currentTime * 100) / 100 : null,
              readyState: video?.readyState ?? null,
              hasSrc: Boolean(video?.currentSrc),
              posterHidden: poster?.dataset.hidden ?? null,
            };
          };
          const opacityOf = (sel) => {
            const el = document.querySelector(sel);
            return el ? Number.parseFloat(getComputedStyle(el).opacity) : null;
          };
          const farmVisual = document.querySelector(".adc-farm-visual");
          return {
            scrollY: Math.round(window.scrollY),
            heroVisualOpacity: opacityOf(".adc-hero-visual"),
            hero: videoState(".adc-hero-video", ".adc-hero-poster"),
            aboutOpacity: opacityOf(".adc-about"),
            about: videoState(".adc-about-video", ".adc-about-poster"),
            farmOpacity: opacityOf(".adc-farm"),
            farm: videoState(".adc-farm-video", null),
            farmWindow: farmVisual
              ? { width: Math.round(farmVisual.getBoundingClientRect().width), height: Math.round(farmVisual.getBoundingClientRect().height) }
              : null,
            heroCopy: opacityOf(".adc-hero-content"),
            isCinematic: Boolean(document.querySelector(".is-cinematic")),
          };
        });

        record.steps.push({
          progress,
          scrollY: state.scrollY,
          luma: grey.mean,
          stdDev: grey.stdDev,
          diffFromPrevious: meanAbsDiff(previous?.pixels, grey.pixels),
          heroOpacity: state.heroVisualOpacity,
          heroTime: state.hero.currentTime,
          heroPosterHidden: state.hero.posterHidden,
          aboutOpacity: state.aboutOpacity,
          aboutTime: state.about.currentTime,
          aboutPosterHidden: state.about.posterHidden,
          farmOpacity: state.farmOpacity,
          farmWindow: state.farmWindow,
          heroCopyOpacity: state.heroCopy,
          isCinematic: state.isCinematic,
        });
        previous = grey;
      }

      const frames = record.steps;
      const darkest = Math.min(...frames.map((s) => s.luma));
      record.darkestLuma = darkest;

      record.checks.push({ check: "stage stays pinned and cinematic on every step", ok: frames.every((s) => s.isCinematic === true) });
      record.checks.push({ check: "no black frame at any progress step", ok: darkest > 10 });
      record.checks.push({ check: "hero video scrubs through the chapter", ok: frames.filter((s) => s.heroTime !== null && s.heroTime > 0).length >= 3 });
      record.checks.push({ check: "about video is loaded before its crossfade", ok: frames.some((s) => s.progress >= 0.3 && (s.aboutTime ?? 0) > 0) });
      record.checks.push({ check: "hero copy is fully revealed at the start", ok: (frames[0].heroCopyOpacity ?? 0) > 0.9 });
      record.checks.push({ check: "no page errors during the walk", ok: errors.length === 0 });

      // Chapter crossfade continuity: the composite must not dip between the
      // two neighbouring steps around 33-40%. Report the actual differences.
      const crossfade = frames.filter((s) => s.progress >= 0.3 && s.progress <= 0.4);
      record.crossfade = crossfade.map((s) => ({ progress: s.progress, luma: s.luma, diff: s.diffFromPrevious }));
      record.maxStepDiff = Math.max(...frames.map((s) => s.diffFromPrevious ?? 0));
      // Large frame-to-frame deltas are expected inside the film footage;
      // the continuity guard targets the composed chapter fades only.
      record.checks.push({
        check: "hero-to-about crossfade stays progressive (no hard cut)",
        // The first crossfade sample compares against the previous chapter,
        // not against another crossfade frame.
        ok: crossfade.slice(1).every((s) => s.diffFromPrevious === null || s.diffFromPrevious < 35),
      });
      record.checks.push({
        check: "about poster is retired once its frame is painted",
        ok: frames.filter((s) => s.progress >= 0.4).every((s) => s.aboutPosterHidden === "true"),
      });
      record.checks.push({
        check: "hero poster is retired across the scrubbed chapter",
        ok: frames.filter((s) => s.progress >= 0.1).every((s) => s.heroPosterHidden === "true"),
      });

      // Farm docking: the media window must end smaller than the viewport.
      const last = frames[frames.length - 1];
      record.checks.push({
        check: "farm media docks into its editorial window by the end",
        ok: Boolean(last.farmWindow) && last.farmWindow.width < profile.viewport.width * 0.95,
      });
    } catch (error) {
      failed = true;
      record.error = error.message;
    } finally {
      await context.close();
    }

    if (record.checks.some((c) => !c.ok)) failed = true;
    records.push(record);
    const ok = !record.error && record.checks.length > 0 && record.checks.every((c) => c.ok);
    if (!ok) failed = true;
    console.log(JSON.stringify({ profile: record.profile, ok, steps: record.steps.length, darkest: record.darkestLuma, maxStepDiff: record.maxStepDiff, error: record.error }));
  }
} finally {
  await browser.close();
}

await fs.writeFile(path.join(out, "cinematic.json"), JSON.stringify(records, null, 2));
console.log("Profiles:", records.length, "failed:", failed);
if (failed || records.length !== PROFILES.length) process.exitCode = 1;

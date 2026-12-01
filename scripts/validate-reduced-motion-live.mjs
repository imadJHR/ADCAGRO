import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/*
 * P4.1 — Live reduced-motion switch.
 *
 * Toggles prefers-reduced-motion while the page is actively scrolling and
 * checks that the cinematic engine degrades and recovers: videos release
 * their sources, posters cover every stage, no video file is fetched in
 * reduced mode, and the scrubbers come back when the preference returns.
 */

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/p4-1/reduced-motion");
await fs.mkdir(out, { recursive: true });

const PROFILES = [
  { name: "desktop-1366", viewport: { width: 1366, height: 768 }, anchor: "stage" },
  { name: "mobile-390", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, anchor: "about" },
];

const meanLuma = async (file) => {
  const { data } = await sharp(file).resize({ width: 200 }).greyscale().raw().toBuffer({ resolveWithObject: true });
  let sum = 0;
  for (const value of data) sum += value;
  return Math.round((sum / data.length) * 100) / 100;
};

const readState = (page) =>
  page.evaluate(() => {
    const read = (videoSel, posterSel) => {
      const video = document.querySelector(videoSel);
      const poster = document.querySelector(posterSel);
      return {
        // Chrome keeps the last currentSrc after the attribute is removed and
        // the element is reloaded, so the attribute/networkState pair is the
        // real signal that the resource was released.
        hasSrc: Boolean(video?.getAttribute("src")),
        src: video?.currentSrc ? new URL(video.currentSrc).pathname : null,
        networkState: video?.networkState ?? null,
        paused: video?.paused ?? null,
        readyState: video?.readyState ?? null,
        currentTime: video && Number.isFinite(video.currentTime) ? Math.round(video.currentTime * 100) / 100 : null,
        posterHidden: poster?.dataset.hidden ?? null,
        posterOpacity: poster ? Number.parseFloat(getComputedStyle(poster).opacity) : null,
      };
    };
    return {
      scrollY: Math.round(window.scrollY),
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      isCinematic: Boolean(document.querySelector(".is-cinematic")),
      hero: read(".adc-hero-video", ".adc-hero-poster"),
      about: read(".adc-about-video", ".adc-about-poster"),
      farm: read(".adc-farm-video", null),
    };
  });

const browser = await chromium.launch({ headless: true });
const records = [];
let failed = false;

try {
  for (const profile of PROFILES) {
    const record = { profile: profile.name, checks: [], phases: [], requests: [] };
    const context = await browser.newContext({
      viewport: profile.viewport,
      ...(profile.isMobile
        ? { isMobile: true, hasTouch: true, deviceScaleFactor: profile.deviceScaleFactor }
        : {}),
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (/\.mp4(?:$|\?)/.test(request.url())) record.requests.push({ url: request.url(), at: Date.now() });
    });

    try {
      await page.goto(base + "/", { waitUntil: "load", timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);

      const target = await page.evaluate((mode) => {
        if (mode === "about") {
          const about = document.querySelector(".adc-about");
          return about.getBoundingClientRect().top + window.scrollY - 60;
        }
        const trigger = window.ScrollTrigger?.getAll().find((t) => t.vars?.id === "adc-master-cinematic");
        return trigger ? trigger.start + (trigger.end - trigger.start) * 0.24 : window.innerHeight * 2;
      }, profile.anchor);
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), target);
      await page.waitForTimeout(1800);

      const capture = async (phase) => {
        const file = path.join(out, `${profile.name}-${phase}.jpg`);
        await page.screenshot({ path: file, type: "jpeg", quality: 82 });
        return { phase, ...(await readState(page)), luma: await meanLuma(file) };
      };

      record.phases.push(await capture("before"));

      const startRequests = record.requests.length;
      // Drive real scrolling, then flip the preference mid-flight.
      await page.evaluate(() => {
        window.__adcScrollStop = false;
        const step = () => {
          if (window.__adcScrollStop) return;
          window.scrollBy(0, 7);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      await page.waitForTimeout(500);
      const beforeSwitch = await readState(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const switchAt = Date.now();
      await page.waitForTimeout(1100);
      record.phases.push(await capture("reduced"));
      const duringReducerRequests = record.requests.filter((r) => r.at >= switchAt).length;

      await page.evaluate(() => {
        window.__adcScrollStop = true;
      });
      const afterReduced = await readState(page);

      // Further scrolling must not fetch video in reduced mode.
      await page.evaluate(() => window.scrollBy(0, 1400));
      await page.waitForTimeout(900);
      const scrolledRequests = record.requests.filter((r) => r.at >= switchAt).length;
      record.phases.push(await capture("reduced-scrolled"));

      // Restore the preference and let the scrubbers rebuild.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const restoreAt = Date.now();
      let restored = null;
      for (let attempt = 0; attempt < 40; attempt += 1) {
        await page.waitForTimeout(250);
        restored = await readState(page);
        if (restored.hero.hasSrc || restored.about.hasSrc) break;
      }
      await page.waitForTimeout(900);
      record.phases.push(await capture("restored"));

      const reducedPhase = record.phases.find((p) => p.phase === "reduced");
      const reducedScrolled = record.phases.find((p) => p.phase === "reduced-scrolled");
      const restoredPhase = record.phases.find((p) => p.phase === "restored");
      const beforePhase = record.phases.find((p) => p.phase === "before");

      record.switch = {
        scrollDeltaBeforeSwitch: beforeSwitch.scrollY - beforePhase.scrollY,
        scrollDeltaDuringSwitch: afterReduced.scrollY - beforeSwitch.scrollY,
        scrollDeltaAfterRestore: restoredPhase.scrollY - reducedScrolled.scrollY,
        videoRequestsBefore: startRequests,
        videoRequestsDuringReduced: duringReducerRequests,
        videoRequestsAfterFurtherScroll: scrolledRequests,
        videoRequestsAfterRestore: record.requests.filter((r) => r.at >= restoreAt).length,
      };

      const check = (name, ok) => {
        record.checks.push({ check: name, ok });
        if (!ok) failed = true;
      };

      check("the page was actually scrolling when the preference flipped", record.switch.scrollDeltaBeforeSwitch > 20);
      check("preference is reported as reduce after the switch", reducedPhase.reduced === true);
      check(
        "all video sources are released in reduced mode",
        !reducedPhase.hero.hasSrc && !reducedPhase.about.hasSrc && !reducedPhase.farm.hasSrc &&
          reducedPhase.hero.networkState === 0 && reducedPhase.about.networkState === 0
      );
      check("every poster covers its stage in reduced mode", reducedPhase.hero.posterHidden === "false" && reducedPhase.about.posterHidden === "false");
      check("no video file is requested in reduced mode", record.switch.videoRequestsDuringReduced === 0);
      check("scrolling further in reduced mode fetches no video", record.switch.videoRequestsAfterFurtherScroll === 0);
      check("reduced mode never shows a black stage", reducedPhase.luma > 10 && reducedScrolled.luma > 10);
      check("scrubbers reattach a source when the preference returns", Boolean(restoredPhase.hero.hasSrc || restoredPhase.about.hasSrc));
      check("poster retires again after the restored seek", restoredPhase.hero.posterHidden === "true" || restoredPhase.about.posterHidden === "true");
      check("no page errors across the live switch", errors.length === 0);
      record.errors = errors;
      record.restoredObserved = restored;
    } catch (error) {
      failed = true;
      record.error = error.message;
    } finally {
      await context.close();
    }

    records.push(record);
    console.log(
      JSON.stringify({
        profile: record.profile,
        ok: record.checks.every((c) => c.ok),
        switch: record.switch,
        failed: record.checks.filter((c) => !c.ok).map((c) => c.check),
        error: record.error,
      })
    );
  }
} finally {
  await browser.close();
}

await fs.writeFile(path.join(out, "reduced-motion-live.json"), JSON.stringify(records, null, 2));
console.log("Profiles:", records.length, "failed:", failed);
if (failed || records.length !== PROFILES.length) process.exitCode = 1;

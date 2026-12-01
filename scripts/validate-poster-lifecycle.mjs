import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

/*
 * P4-D — Poster lifecycle guard.
 *
 * The first-frame poster must cover the video whenever the element cannot
 * paint a frame (no source, error, emptied, loading, breakpoint teardown)
 * and must step aside as soon as a decoded frame is available. This script
 * drives those transitions directly and records the attribute/opacity state.
 */

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/poster-lifecycle");
await fs.mkdir(out, { recursive: true });

const SCENES = {
  hero: { video: ".adc-hero-video", poster: ".adc-hero-poster" },
  about: { video: ".adc-about-video", poster: ".adc-about-poster" },
};

const browser = await chromium.launch({ headless: true });
const records = [];
let failed = false;

async function readScene(page, scene) {
  const selectors = SCENES[scene];
  return page.evaluate(
    ({ video: videoSel, poster: posterSel }) => {
      const video = document.querySelector(videoSel);
      const poster = document.querySelector(posterSel);
      if (!video || !poster) return { present: false };
      return {
        present: true,
        hiddenAttr: poster.getAttribute("data-hidden"),
        opacity: Number.parseFloat(getComputedStyle(poster).opacity),
        hasSrc: Boolean(video.currentSrc && video.getAttribute("src")),
        readyState: video.readyState,
        error: video.error?.code ?? null,
        currentTime: Number.isFinite(video.currentTime)
          ? Math.round(video.currentTime * 1000) / 1000
          : null,
        paused: video.paused,
      };
    },
    selectors
  );
}

/*
 * Polls the live DOM from Node instead of shipping predicate source into the
 * page: production builds may forbid `new Function`, and this keeps the
 * assertions readable.
 */
async function waitScene(page, scene, predicate, timeout = 20000) {
  const started = Date.now();
  let last = null;
  while (Date.now() - started < timeout) {
    last = await readScene(page, scene);
    if (last && last.present && predicate(last)) return last;
    await page.waitForTimeout(100);
  }
  throw new Error(
    `scene "${scene}" did not satisfy the predicate in ${timeout}ms (last=${JSON.stringify(last)})`
  );
}

function assert(condition, label, record) {
  const entry = { check: label, ok: Boolean(condition) };
  record.checks.push(entry);
  if (!entry.ok) failed = true;
  return condition;
}

function meanLuma(page, selector) {
  return page.evaluate((sel) => {
    const video = document.querySelector(sel);
    if (!video) return null;
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 27;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    try {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
    } catch {
      return null;
    }
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    }
    return Math.round((sum / (data.length / 4)) * 100) / 100;
  }, selector);
}

const isVisible = (state) => state.hiddenAttr === "false" && state.opacity >= 0.99;

/*
 * The poster fades over 220ms, so an attribute flip is not proof the layer is
 * opaque again. Wait for the transition to settle before asserting.
 */
async function waitOpaque(page, scene, timeout = 3000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const state = await readScene(page, scene);
    if (state.present && state.hiddenAttr === "false" && state.opacity >= 0.99) return state;
    await page.waitForTimeout(50);
  }
  return readScene(page, scene);
}

async function desktopScenario() {
  const record = { scenario: "desktop-1366-ar", checks: [], observations: [] };
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    locale: "ar-MA",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  try {
    await page.goto(base + "/", { waitUntil: "load", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);

    await waitScene(page, "hero", (s) => s.hasSrc && s.readyState >= 2);
    await page.waitForTimeout(400);
    record.observations.push({ phase: "at-rest", hero: await readScene(page, "hero") });
    // Documented P4 contract: the poster is only retired after a completed
    // seek, so at rest (frame 0, no seek) it keeps covering the stage.
    assert(
      isVisible(record.observations.at(-1).hero),
      "hero poster covers the stage at rest before any seek",
      record
    );

    const luma = await meanLuma(page, SCENES.hero.video);
    record.observations.push({ phase: "at-rest", heroMeanLuma: luma });
    assert(luma !== null && luma > 12, "hero has a painted frame behind the poster", record);
    await page.screenshot({ path: path.join(out, "desktop-1366-at-rest.png") });

    // The desktop stage is pinned for nine viewports; the About video only
    // warms once the cinematic progress passes 0.16, so scroll well inside it.
    await page.evaluate(() =>
      window.scrollTo({
        top: (document.documentElement.scrollHeight - window.innerHeight) * 0.25,
        behavior: "instant",
      })
    );
    await page.waitForTimeout(1200);
    await waitScene(page, "hero", (s) => s.hiddenAttr === "true", 15000);
    assert(true, "hero poster steps aside once scrolling drives the first seek", record);
    await waitScene(page, "about", (s) => s.hasSrc && s.readyState >= 2);
    record.observations.push({ phase: "scrolled", hero: await readScene(page, "hero"), about: await readScene(page, "about") });
    await waitScene(page, "about", (s) => s.hiddenAttr === "true", 15000);
    assert(true, "about poster hides after the scene seeks a decoded frame", record);
    record.observations.push({ phase: "scrolled", about: await readScene(page, "about") });

    // Synthetic media failure: the poster must come back immediately.
    await page.evaluate((sel) => {
      document.querySelector(sel).dispatchEvent(new Event("error"));
    }, SCENES.hero.video);
    await waitScene(page, "hero", (s) => s.hiddenAttr === "false");
    const afterError = await waitOpaque(page, "hero");
    record.observations.push({ phase: "error", hero: afterError });
    assert(isVisible(afterError), "hero poster returns on media error", record);

    // A later successful frame must hide it again.
    await page.evaluate((sel) => {
      document.querySelector(sel).dispatchEvent(new Event("seeked"));
    }, SCENES.hero.video);
    await waitScene(page, "hero", (s) => s.hiddenAttr === "true");
    assert(true, "hero poster hides again after a valid seeked frame", record);

    // Source teardown (breakpoint change, scrubber destroy) must restore it.
    await page.evaluate((sel) => {
      const video = document.querySelector(sel);
      video.removeAttribute("src");
      video.load();
    }, SCENES.hero.video);
    const afterEmpty = await waitOpaque(page, "hero");
    record.observations.push({ phase: "emptied", hero: afterEmpty });
    assert(isVisible(afterEmpty), "hero poster returns when the source is emptied", record);

    await page.screenshot({ path: path.join(out, "desktop-1366-emptied.png") });
    assert(errors.length === 0, `no page errors (${errors.join("; ")})`, record);
  } finally {
    await context.close();
  }
  return record;
}

async function breakpointScenario() {
  const record = { scenario: "breakpoint-1366-to-390-ar", checks: [], observations: [] };
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    locale: "ar-MA",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  try {
    await page.goto(base + "/", { waitUntil: "load", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await waitScene(page, "hero", (s) => s.hasSrc && s.readyState >= 2).catch(() => {});
    await page.waitForTimeout(500);

    await page.evaluate(() => {
      window.__adcPosterViolations = [];
      const scenes = [
        [".adc-hero-video", ".adc-hero-poster"],
        [".adc-about-video", ".adc-about-poster"],
      ];
      window.__adcPosterTimer = window.setInterval(() => {
        for (const [videoSel, posterSel] of scenes) {
          const video = document.querySelector(videoSel);
          const poster = document.querySelector(posterSel);
          if (!video || !poster) continue;
          const hidden = poster.getAttribute("data-hidden") === "true";
          const canPaint =
            Boolean(video.currentSrc && video.getAttribute("src")) &&
            !video.error &&
            video.readyState >= 2;
          if (hidden && !canPaint) {
            window.__adcPosterViolations.push({
              scene: posterSel,
              readyState: video.readyState,
              hasSrc: Boolean(video.currentSrc),
              error: video.error?.code ?? null,
              at: Math.round(performance.now()),
            });
          }
        }
      }, 25);
    });

    for (const width of [1023, 1024, 390, 1024, 390, 1366]) {
      await page.setViewportSize({ width, height: width < 1024 ? 844 : 768 });
      await page.waitForTimeout(900);
      record.observations.push({
        width,
        hero: await readScene(page, "hero"),
        about: await readScene(page, "about"),
      });
    }

    const violations = await page.evaluate(() => {
      window.clearInterval(window.__adcPosterTimer);
      return window.__adcPosterViolations;
    });

    record.violations = violations;
    assert(
      violations.length === 0,
      "poster never covered a video that could paint (no black frame window)",
      record
    );
    assert(errors.length === 0, `no page errors across breakpoints (${errors.join("; ")})`, record);
  } finally {
    await context.close();
  }
  return record;
}

async function mobileScenario() {
  const record = { scenario: "mobile-390-ar", checks: [], observations: [] };
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    locale: "ar-MA",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  try {
    await page.goto(base + "/", { waitUntil: "load", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    record.observations.push({ phase: "top", hero: await readScene(page, "hero") });
    assert(
      isVisible(record.observations.at(-1).hero),
      "mobile hero poster covers the stage until the scrubber attaches a source",
      record
    );

    // The hero is scrubbed on mobile: the video only attaches and seeks once
    // the visitor actually scrolls.
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
    await waitScene(page, "hero", (s) => s.hasSrc && s.readyState >= 2);
    await waitScene(page, "hero", (s) => s.hiddenAttr === "true");
    record.observations.push({ phase: "scrolled-hero", hero: await readScene(page, "hero") });
    assert(true, "mobile hero poster hides after the first scrubbed seek", record);
    const heroLuma = await meanLuma(page, SCENES.hero.video);
    assert(heroLuma !== null && heroLuma > 12, "mobile hero frame is painted behind the poster", record);

    await page.evaluate(() => {
      const about = document.querySelector(".adc-about");
      window.scrollTo({ top: about.getBoundingClientRect().top + window.scrollY - 40, behavior: "instant" });
    });
    await page.waitForTimeout(1200);
    await waitScene(page, "about", (s) => s.hasSrc && s.readyState >= 2);
    await waitScene(page, "about", (s) => s.hiddenAttr === "true", 15000);
    record.observations.push({ phase: "about", about: await readScene(page, "about") });
    assert(true, "mobile about poster hides after warm-up seek", record);
    const luma = await meanLuma(page, SCENES.about.video);
    assert(luma !== null && luma > 12, "mobile about frame is painted behind the poster", record);
    record.observations.push({ phase: "about", aboutMeanLuma: luma });

    await page.screenshot({ path: path.join(out, "mobile-390-about.png") });
    assert(errors.length === 0, `no page errors (${errors.join("; ")})`, record);
  } finally {
    await context.close();
  }
  return record;
}

async function reducedMotionScenario() {
  const record = { scenario: "reduced-motion-390-en", checks: [], observations: [] };
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const videoRequests = [];
  page.on("request", (request) => {
    if (/\.mp4(?:$|\?)/.test(request.url())) videoRequests.push(request.url());
  });

  try {
    await page.goto(base + "/en", { waitUntil: "load", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    const hero = await readScene(page, "hero");
    record.observations.push({ phase: "top", hero, videoRequests: [...videoRequests] });
    assert(isVisible(hero), "reduced motion keeps the hero poster visible", record);
    assert(!hero.hasSrc, "reduced motion never attaches a video source", record);
    assert(videoRequests.length === 0, "reduced motion requests no video file", record);

    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(800);
    const about = await readScene(page, "about");
    record.observations.push({ phase: "bottom", about, videoRequests: [...videoRequests] });
    assert(isVisible(about), "reduced motion keeps the about poster visible", record);
    assert(videoRequests.length === 0, "no video requested after scrolling in reduced motion", record);
  } finally {
    await context.close();
  }
  return record;
}

try {
  for (const scenario of [desktopScenario, breakpointScenario, mobileScenario, reducedMotionScenario]) {
    let record;
    try {
      record = await scenario();
    } catch (error) {
      failed = true;
      record = { scenario: scenario.name, checks: [{ check: error.message, ok: false }], observations: [] };
    }
    records.push(record);
    console.log(
      JSON.stringify({
        scenario: record.scenario,
        ok: record.checks.every((check) => check.ok),
        checks: record.checks,
      })
    );
    if (!record.checks.every((check) => check.ok)) failed = true;
  }
} finally {
  await browser.close();
}

await fs.writeFile(
  path.join(out, "poster-lifecycle.json"),
  JSON.stringify(records, null, 2)
);
console.log("Scenarios:", records.length, "failed:", failed);
if (failed || records.length !== 4) process.exitCode = 1;

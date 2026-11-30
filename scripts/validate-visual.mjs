import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/visual");
await fs.mkdir(out, { recursive: true });

const profiles = [
  ...["ar", "en"].flatMap(locale => [320, 360, 430, 768].map(width => ({
    name: `compact-${width}`, locale, url: locale === "ar" ? "/" : "/en",
    viewport: { width, height: width === 768 ? 1024 : width === 320 ? 568 : width === 360 ? 780 : 932 },
    isMobile: width < 768, hasTouch: true, deviceScaleFactor: 1,
  }))),
  { name: "desktop-1366", locale: "ar", url: "/", viewport: { width: 1366, height: 768 } },
  { name: "desktop-1920", locale: "ar", url: "/", viewport: { width: 1920, height: 1080 } },
  { name: "tablet-768", locale: "ar", url: "/", viewport: { width: 768, height: 1024 } },
  { name: "mobile-390", locale: "ar", url: "/", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "desktop-1366", locale: "en", url: "/en", viewport: { width: 1366, height: 768 } },
  { name: "tablet-768", locale: "en", url: "/en", viewport: { width: 768, height: 1024 } },
  { name: "mobile-390", locale: "en", url: "/en", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "reduced-motion", locale: "en", url: "/en", viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" },
];

const browser = await chromium.launch({ headless: true });
const results = [];
let failed = false;

try {
  for (const profile of profiles) {
    const { name, locale, url, ...options } = profile;
    const context = await browser.newContext(options);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.status() + " " + r.url());
    });

    const tag = `${locale}-${name}`;
    try {
      await page.goto(base + url, { waitUntil: "load", timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);

      const samples = [];
      const shot = async (label) => {
        const file = path.join(out, `${tag}-${label}.png`);
        await page.screenshot({ path: file, fullPage: false });
        const state = await page.evaluate(() => ({
          scrollY: Math.round(window.scrollY),
          overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
          videos: [...document.querySelectorAll("video")].map((v) => ({
            src: v.currentSrc ? new URL(v.currentSrc).pathname : null,
            time: Number.isFinite(v.currentTime) ? Math.round(v.currentTime * 100) / 100 : null,
            ready: v.readyState,
            error: v.error?.code ?? null,
          })),
          mobilePinSpacers: document.querySelectorAll(".pin-spacer-adc-mobile-hero, .pin-spacer-adc-mobile-about, .pin-spacer-adc-mobile-farm").length,
          heroExtraBottom: (() => {
            const hero = document.querySelector(".adc-hero");
            const scene = document.querySelector(".adc-hero-scene");
            return hero && scene ? Math.round(hero.getBoundingClientRect().bottom - scene.getBoundingClientRect().bottom) : null;
          })(),
          triggers: typeof window.ScrollTrigger !== "undefined" ? window.ScrollTrigger.getAll().length : null,
        }));
        samples.push({ label, ...state });
      };

      await shot("00-initial");
      for (const f of [0.25, 0.5, 0.75, 1]) {
        await page.evaluate((fraction) => window.scrollTo({
          top: (document.documentElement.scrollHeight - innerHeight) * fraction,
          behavior: "instant",
        }), f);
        await page.waitForTimeout(500);
        await shot(`fwd-${Math.round(f * 100)}`);
      }
      for (const f of [0.6, 0.3, 0]) {
        await page.evaluate((fraction) => window.scrollTo({
          top: (document.documentElement.scrollHeight - innerHeight) * fraction,
          behavior: "instant",
        }), f);
        await page.waitForTimeout(500);
        await shot(`back-${Math.round(f * 100)}`);
      }

      const compact = options.viewport.width < 1024;
      const ok = errors.length === 0 && samples.every((s) => s.overflow <= 1 && s.videos.every((v) => v.error === null) && (!compact || (s.mobilePinSpacers === 0 && s.heroExtraBottom !== null && Math.abs(s.heroExtraBottom) <= 24)));
      if (!ok) failed = true;
      const record = { tag, viewport: options.viewport, ok, errors, samples };
      results.push(record);
      console.log(JSON.stringify({ tag, ok, errors, frames: samples.length, videoErrors: samples.flatMap((s) => s.videos.filter((v) => v.error !== null)).length }));
    } catch (error) {
      failed = true;
      console.error(tag, error.message);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}

await fs.writeFile(path.join(out, "validation.json"), JSON.stringify(results, null, 2));
console.log("Profiles:", results.length, "/", profiles.length, "failed:", failed);
if (failed || results.length !== profiles.length) process.exitCode = 1;

import { chromium } from "@playwright/test";

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const browser = await chromium.launch({ headless: true });
const results = [];
let failed = false;

try {
  for (const locale of ["ar", "en"]) {
    for (const profile of [
      { name: "desktop", viewport: { width: 1366, height: 768 } },
      { name: "mobile", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
      { name: "reduced-motion", viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" },
    ]) {
      const { name, ...options } = profile;
      const context = await browser.newContext(options);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("response", response => {
        if (response.status() >= 400 && response.url().startsWith(base)) {
          errors.push(response.status() + " " + response.url());
        }
      });
      try {
        await page.addInitScript(() => {
          window.__adcLcp = null;
          try {
            new PerformanceObserver(list => {
              const entries = list.getEntries();
              if (entries.length) window.__adcLcp = entries[entries.length - 1].startTime;
            }).observe({ type: "largest-contentful-paint", buffered: true });
          } catch {}
        });
        const response = await page.goto(base + (locale === "ar" ? "/" : "/en"), { waitUntil: "load", timeout: 60000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(1500);
        const initial = await page.evaluate(() => {
          const resources = performance.getEntriesByType("resource");
          const categories = {};
          for (const item of resources) {
            const pathname = new URL(item.name).pathname;
            const kind = /\.mp4$/.test(pathname) ? "video"
              : /\.(?:woff2?|ttf)$/.test(pathname) ? "font"
              : /\.(?:png|jpe?g|webp|avif|svg|ico)$/.test(pathname) || pathname === "/_next/image" ? "image"
              : /\.js$/.test(pathname) ? "javascript"
              : /\.css$/.test(pathname) ? "css" : "other";
            categories[kind] = (categories[kind] ?? 0) + item.transferSize;
          }
          return {
            byResourceType: categories,
            largestTransfers: resources.filter(item => item.transferSize > 0)
              .sort((a, b) => b.transferSize - a.transferSize).slice(0, 10)
              .map(item => ({ path: new URL(item.name).pathname, bytes: item.transferSize })),
            lang: document.documentElement.lang, dir: document.documentElement.dir,
            lcpMs: window.__adcLcp === null ? null : Math.round(window.__adcLcp),
            transferredBytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
            requestedVideos: [...new Set(resources.filter(item => /\.mp4(?:$|\?)/.test(item.name)).map(item => new URL(item.name).pathname))],
            overflowPx: Math.max(0, document.documentElement.scrollWidth - innerWidth),
            missingSections: ["home","about","farm-management","agricultural-drones","agritech","products","export","vision","contact"].filter(id => !document.getElementById(id)),
          };
        });
        for (const fraction of [0.2, 0.4, 0.6, 0.8, 1, 0]) {
          await page.evaluate(f => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * f, behavior: "instant" }), fraction);
          await page.waitForTimeout(400);
        }
        const end = await page.evaluate(() => ({
          videos: Array.from(document.querySelectorAll("video")).map(v => ({ source: v.currentSrc ? new URL(v.currentSrc).pathname : null, error: v.error?.code ?? null })),
          overflowPx: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        }));
        const ok = response?.ok() && initial.lang === locale && initial.dir === (locale === "ar" ? "rtl" : "ltr") &&
          initial.overflowPx <= 1 && end.overflowPx <= 1 && initial.missingSections.length === 0 &&
          !errors.length && end.videos.every(v => v.error === null) &&
          (name !== "reduced-motion" || end.videos.every(v => v.source === null));
        if (!ok) failed = true;
        const record = { locale, profile: name, ok, initial, end, errors };
        results.push(record);
        console.log(JSON.stringify(record));
      } catch (error) {
        failed = true;
        console.error(locale, name, error.message);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
console.log("Completed profiles:", results.length, "/ 6");
if (failed || results.length !== 6) process.exitCode = 1;

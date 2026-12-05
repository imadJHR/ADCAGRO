import { chromium } from "@playwright/test";
import { mkdir, writeFile, rename } from "node:fs/promises";
import path from "node:path";

const base = process.env.ADC_TEST_URL ?? "http://127.0.0.1:3110";
const folder = path.resolve(process.env.ADC_CINEMATIC_OUT ?? "out/cinematic-transition");
const recording = process.env.ADC_CINEMATIC_RECORD === "1";
await mkdir(folder, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", ignoreDefaultArgs: ["--disable-gpu-compositing"], args: ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"] });
const system = await browser.newBrowserCDPSession();
const { gpu } = await system.send("SystemInfo.getInfo");
const result = { recording, gpu: { devices: gpu.devices, features: gpu.featureStatus, renderer: gpu.auxAttributes?.glRenderer }, profiles: [] };
try {
  for (const locale of (process.env.ADC_CINEMATIC_LOCALES ?? "en,ar").split(",")) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...(recording ? { recordVideo: { dir: folder, size: { width: 1280, height: 800 } } } : {}) });
    const page = await context.newPage();
    await page.bringToFront();
    await page.goto(base + (locale === "en" ? "/en" : "/"));
    await page.evaluate(() => document.fonts.ready);
    // Force a first compositor paint outside the measurement window.
    await page.screenshot({ timeout: 15000 });
    const profile = await page.evaluate(async () => {
      const hero = document.querySelector(".adc-hero");
      const runway = document.querySelector(".adc-hero-runway");
      const about = document.querySelector("#about");
      const video = document.querySelector(".adc-hero-video");
      const poster = document.querySelector(".adc-hero-poster");
      const mask = document.querySelector("#adc-hero-mask-path");
      const end = runway.offsetHeight - hero.offsetHeight;
      const points = [[0, 0], [.22, 1100], [.48, 2300], [.48, 2900], [1.05, 3800], [1.5, 4600], [.16, 4830], [.16, 5500], [.80, 5750], [.80, 6500], [0, 7300], [0, 7900]];
      const frames = [];
      const samples = [];
      let presented = null;
      let frameHandle;
      const onFrame = (_now, metadata) => {
        presented = metadata.mediaTime;
        frameHandle = video.requestVideoFrameCallback(onFrame);
      };
      if (video.requestVideoFrameCallback) frameHandle = video.requestVideoFrameCallback(onFrame);
      await new Promise(resolve => {
        let start;
        let last;
        let sample = 0;
        const tick = now => {
          start ??= now;
          const elapsed = now - start;
          if (last !== undefined) frames.push(now - last);
          last = now;
          const next = points.findIndex((point, index) => index && elapsed <= point[1]);
          if (next < 0) { resolve(); return; }
          const [a, t] = points[next - 1];
          const [b, stop] = points[next];
          if (elapsed >= points[sample][1]) {
            samples.push({ ms: Math.round(elapsed), y: scrollY, hero: hero.getBoundingClientRect().bottom, about: about.getBoundingClientRect().top, mediaTime: video.currentTime, presented, poster: Number(getComputedStyle(poster).opacity), path: mask.getAttribute("d"), phase: sample });
            sample++;
          }
          window.scrollTo(0, end * (a + (b - a) * (elapsed - t) / (stop - t)));
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (frameHandle !== undefined) video.cancelVideoFrameCallback(frameHandle);
      const sorted = [...frames].sort((a, b) => a - b);
      const percentile = p => sorted[Math.floor((sorted.length - 1) * p)];
      return { locale: document.documentElement.lang, dir: document.documentElement.dir, runway: end, frames: frames.length, fps: 1000 * frames.length / frames.reduce((a, b) => a + b, 0), p50: percentile(.5), p95: percentile(.95), over25ms: frames.filter(ms => ms > 25).length, samples, frameIntervals: frames };
    });
    if (!recording) {
      profile.checkpoints = [];
      for (const fraction of [.25, .9, .45, 1.1, .45, 0]) {
        const y = Math.round(profile.runway * fraction);
        await page.evaluate(y => window.scrollTo(0, y), y);
        await page.waitForFunction(y => Math.abs(scrollY - y) <= 1, y);
        if (fraction <= .9) {
          const settled = await page.waitForFunction(({ y, runway }) => {
            const video = document.querySelector(".adc-hero-video");
            const expected = Math.min(1, y / runway / .88) * (video.duration - 1 / 30);
            return Number.isFinite(expected) && !video.seeking && Math.abs(video.currentTime - expected) <= .05;
          }, { y, runway: profile.runway }, { timeout: 7000 }).then(() => true, () => false);
          profile.checkpoints.push({ fraction, settled });
        }
      }
    }
    result.profiles.push(profile);
    console.log(JSON.stringify({ locale, fps: profile.fps, p95: profile.p95, frames: profile.frames }));
    const video = page.video();
    await context.close();
    if (video) await rename(await video.path(), path.join(folder, `${locale}.webm`));
  }
} finally {
  await browser.close();
}
await writeFile(path.join(folder, recording ? "video.json" : "metrics.json"), JSON.stringify(result, null, 2));
if (!recording && result.profiles.some(profile => profile.checkpoints.some(point => !point.settled))) process.exitCode = 1;

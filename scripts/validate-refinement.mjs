import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, firefox, webkit } from "@playwright/test";

const base = process.env.ADC_TEST_URL ?? "http://127.0.0.1:3000";
const out = process.env.ADC_QA_OUT ?? "out/creative-qa/after";
const routes = ["/", "/about", "/activities", ...[
  "farm-management", "agricultural-drones", "agritech", "export-supply",
].map((slug) => `/activities/${slug}`)];
const widths = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920, 2560];
const mainProfiles = [
  ...widths.map((width) => ({ width, height: width < 768 ? 760 : 900 })),
  { width: 740, height: 360, landscape: true },
  { width: 1024, height: 500, landscape: true },
];
const results = [];
const assets = new Map();
const match = process.env.ADC_QA_MATCH ? new RegExp(process.env.ADC_QA_MATCH) : null;
const url = (locale, route) => `${base}${locale === "en" ? "/en" : ""}${locale === "en" && route === "/" ? "" : route}`;

async function check(name, callback) {
  if (match && !match.test(name)) return;
  try {
    results.push({ name, pass: true, details: await callback() });
  } catch (error) {
    results.push({ name, pass: false, error: String(error) });
    console.error(name, error.message);
  }
}

async function inspect(page, locale, route) {
  assert.equal((await page.goto(url(locale, route), { waitUntil: "domcontentloaded", timeout: 45000 }))?.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  const state = await page.evaluate(() => {
    const sources = [...document.querySelectorAll("main img")].map((img) => {
      const src = new URL(img.currentSrc || img.src);
      return src.searchParams.get("url") ?? src.pathname;
    });
    const coverage = [...document.querySelectorAll("main h1, main h2")].flatMap((title) => {
      const range = document.createRange();
      range.selectNodeContents(title);
      return [...range.getClientRects()]
        .filter((rect) => rect.width && (rect.left < -2 || rect.right > innerWidth + 2))
        .map(() => title.textContent.trim());
    });
    const localFragments = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.hash);
    return {
      locale: document.documentElement.lang,
      dir: document.documentElement.dir,
      width: document.documentElement.scrollWidth,
      viewport: innerWidth,
      titles: document.querySelectorAll("h1").length,
      coverage,
      missingTargets: localFragments.filter((hash) => hash && !document.getElementById(hash.slice(1))),
      badImages: [...document.querySelectorAll("main img")].filter((img) => img.complete && !img.naturalWidth).map((img) => img.src),
      placeholders: document.querySelectorAll("main .adc-corp-plate").length,
      videos: [...document.querySelectorAll("video[src]")].map((video) => video.getAttribute("src")),
      sources,
    };
  });
  assert.equal(state.locale, locale);
  assert.equal(state.dir, locale === "ar" ? "rtl" : "ltr");
  assert.equal(state.titles, 1);
  assert.ok(state.width <= state.viewport + 1, `Horizontal overflow ${state.width - state.viewport}px`);
  assert.deepEqual(state.coverage, [], "Heading outside viewport");
  assert.deepEqual(state.missingTargets, []);
  assert.deepEqual(state.badImages, []);
  assert.equal(state.placeholders, 0);
  assert.deepEqual(state.videos, [], "Reduced motion must keep video sources detached");
  for (const other of ["ar", "en"]) {
    const link = page.locator(`header a[lang="${other}"]`);
    assert.equal(await link.getAttribute("href"), new URL(url(other, route)).pathname);
  }
  const key = `${locale}:${route}`;
  assets.set(key, new Set([...(assets.get(key) ?? []), ...state.sources]));
  return { width: state.viewport, dir: state.dir, images: state.sources.length };
}

async function matrix(browser, label, profiles) {
  for (const { width, height, landscape } of profiles) {
    const labelForHeight = landscape ? ` landscape ${height}` : "";
    const profileTests = ["ar", "en"].flatMap((locale) =>
      routes.map((route) => ({ name: `${label} ${locale} ${width}${labelForHeight} ${route}`, locale, route }))
    );
    if (match && !profileTests.some(({ name }) => match.test(name))) continue;
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width < 768,
      deviceScaleFactor: width < 768 ? 3 : 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    for (const { name, locale, route } of profileTests) {
      await check(name, () => inspect(page, locale, route));
    }
    await context.close();
  }
}

async function anchor(page, fragment) {
  await page.waitForFunction((id) => {
    const target = document.getElementById(id);
    const bar = document.querySelector("header");
    return target && bar && target.getClientRects().length > 0 &&
      target.getBoundingClientRect().top >= bar.getBoundingClientRect().bottom - 3 &&
      target.getBoundingClientRect().top < innerHeight * 0.5;
  }, fragment, { timeout: 4500 });
}

async function interaction(browser, width, locale) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, hasTouch: width < 768 });
  const page = await context.newPage();
  await page.bringToFront();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    const home = url(locale, "/");
    await page.goto(home);
    await page.locator('.adc-hero-actions a[href="#about"]').click();
    await anchor(page, "about");
    assert.equal(new URL(page.url()).hash, "#about");
    await page.goBack();
    await page.waitForFunction(() => scrollY < 5);
    await page.goto(`${home}#products`);
    await anchor(page, "products");
    await page.reload();
    await anchor(page, "products");

    const mobile = width < 1200;
    const toggle = page.locator(mobile ? ".adc-header-toggle" : '[aria-controls="adc-activities-desktop"]');
    if (mobile) await toggle.tap();
    else await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.ok(await toggle.evaluate((el) => el === document.activeElement));

    await page.goto(url(locale, "/activities/agricultural-drones"));
    const other = locale === "ar" ? "en" : "ar";
    await page.locator(`header a[lang="${other}"]`).click();
    await page.waitForURL(url(other, "/activities/agricultural-drones"));
    await page.goto(`${home}#contact`);
    await anchor(page, "contact");
    await page.locator('input[name="name"]').fill("ADC QA");
    await page.locator('input[name="email"]').fill("qa@example.invalid");
    await page.locator('select[name="topic"]').selectOption({ index: 1 });
    await page.locator('textarea[name="message"]').fill("Navigation and accessibility review.");
    await page.locator('.adc-contact-form button[type="submit"]').click();
    assert.ok(await page.getByRole("status").isVisible());
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function scroll(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width < 768 });
  await page.bringToFront();
  const requested = new Set();
  page.on("request", (req) => { if (req.url().endsWith(".mp4")) requested.add(new URL(req.url()).pathname); });
  try {
    await page.goto(url("en", "/"));
    await page.waitForTimeout(450);
    assert.equal(requested.size, 0, "An idle homepage should not request video bytes");
    if (width < 768) {
      const input = await page.context().newCDPSession(page);
      const x = Math.round(width / 2);
      await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: 650 }] });
      for (let y = 620; y >= 220; y -= 40) {
        await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
        await page.waitForTimeout(20);
      }
      await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await input.detach();
    } else {
      await page.mouse.wheel(0, 380);
    }
    await page.waitForFunction(() => scrollY > 70 && document.querySelector(".adc-hero-video").hasAttribute("src"));
    await page.keyboard.press("PageDown");
    await page.waitForFunction(() => scrollY > 500);
    await page.keyboard.press("Home");
    await page.waitForFunction(() => scrollY < 5);
    assert.equal(await page.locator(".pin-spacer").count(), 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.querySelector("video[src]"));
    const before = requested.size;
    await page.locator("#agritech").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    assert.equal(requested.size, before);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.waitForFunction(() => Boolean(document.querySelector(".adc-agritech-video[src]")));
    return { uniqueVideos: [...requested] };
  } finally {
    await page.close();
  }
}

await mkdir(out, { recursive: true });
const chrome = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
try {
  await matrix(chrome, "Chrome", mainProfiles);
  for (const width of [390, 1440]) {
    for (const locale of ["ar", "en"]) await check(`navigation ${locale} ${width}`, () => interaction(chrome, width, locale));
    await check(`scroll and reduced motion ${width}`, () => scroll(chrome, width));
  }
} finally {
  await chrome.close();
}
for (const [name, runner, options] of [["Edge", chromium, { channel: "msedge" }], ["Firefox", firefox, {}], ["WebKit", webkit, {}]]) {
  let browser;
  try {
    browser = await runner.launch(options);
  } catch (error) {
    results.push({ name, unavailable: String(error) });
    continue;
  }
  try {
    await matrix(browser, name, [{ width: 390, height: 760 }, { width: 1440, height: 900 }]);
  } finally {
    await browser.close();
  }
}

await check("Exclusive photography and source files", async () => {
  for (const locale of ["ar", "en"]) {
    const home = assets.get(`${locale}:/`);
    const internal = new Set();
    for (const route of routes.slice(1)) {
      for (const image of assets.get(`${locale}:${route}`)) {
        assert.ok(image.startsWith("/images/corporate/"), `${route}: ${image} is not a corporate asset`);
        assert.ok(!home.has(image), `${route} shares ${image} with the homepage`);
        assert.ok(!internal.has(image), `${route} shares ${image} with another corporate page`);
        internal.add(image);
      }
    }
  }
  const photographs = new Set([...assets.values()].flatMap((set) => [...set].filter((image) => image.startsWith("/images/corporate/"))));
  for (const photo of photographs) assert.equal((await fetch(`${base}${photo}`)).status, 200, photo);
  return { uniqueCorporatePhotographs: photographs.size };
});

const summary = {
  total: results.length,
  passed: results.filter((test) => test.pass).length,
  failed: results.filter((test) => test.pass === false).length,
  unavailable: results.filter((test) => test.unavailable).map((test) => test.name),
};
await writeFile(path.join(out, "playwright.json"), JSON.stringify({ summary, results }, null, 2));
console.log(summary);
if (summary.failed) process.exitCode = 1;

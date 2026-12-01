import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

/*
 * C1.1 — Corporate About page validation.
 *
 * 8 widths x 2 locales (320 → 1920), plus reduced motion at 390 for both
 * locales. Checks structure, layout integrity, Arabic/Latin glyph headroom and
 * mask clipping, contrast, navigation, mobile menu and the photography plates.
 */

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/c1/about");
await fs.mkdir(out, { recursive: true });

const WIDTHS = [
  { width: 320, height: 568, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { width: 360, height: 780, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { width: 430, height: 932, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { width: 768, height: 1024, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  { width: 1024, height: 768 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
];

const PROFILES = [
  ...WIDTHS.flatMap((size) =>
    ["ar", "en"].map((locale) => ({
      name: `${locale}-${size.width}`,
      path: locale === "ar" ? "/about" : "/en/about",
      locale,
      viewport: { width: size.width, height: size.height },
      isMobile: size.isMobile,
      hasTouch: size.hasTouch,
      deviceScaleFactor: size.deviceScaleFactor,
      reduced: false,
    }))
  ),
  ...[390, 1920].flatMap((width) =>
    ["ar", "en"].map((locale) => ({
      name: `${locale}-${width}-reduced`,
      path: locale === "ar" ? "/about" : "/en/about",
      locale,
      viewport: { width, height: width === 390 ? 844 : 1080 },
      isMobile: width === 390,
      hasTouch: width === 390,
      deviceScaleFactor: width === 390 ? 2 : 1,
      reduced: true,
    }))
  ),
];

const SECTIONS = ["presentation", "mission", "expertise", "technology", "values", "international", "partnership"];

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrastRatio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};

const parseRgb = (value) => {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const parts = match[1].split(",").map((part) => Number.parseFloat(part.trim()));
  return [parts[0], parts[1], parts[2]];
};

const browser = await chromium.launch({ headless: true });
const records = [];
let failed = false;

for (const profile of PROFILES) {
  const record = { profile: profile.name, locale: profile.locale, width: profile.viewport.width, checks: [], console: [] };
  const context = await browser.newContext({
    viewport: profile.viewport,
    isMobile: profile.isMobile,
    hasTouch: profile.hasTouch,
    deviceScaleFactor: profile.deviceScaleFactor,
    reducedMotion: profile.reduced ? "reduce" : undefined,
    locale: profile.locale === "ar" ? "ar-MA" : "en-US",
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  const failedResponses = [];
  const videoRequests = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().startsWith(base)) {
      failedResponses.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("request", (request) => {
    if (/\.(mp4|webm)(?:$|\?)/.test(request.url())) videoRequests.push(request.url());
  });

  const check = (name, ok, detail) => {
    record.checks.push({ check: name, ok: Boolean(ok), detail });
    if (!ok) failed = true;
  };

  try {
    const response = await page.goto(base + profile.path, { waitUntil: "load", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);

    const html = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      h1Count: document.querySelectorAll("h1").length,
      h1Text: document.querySelector("h1")?.textContent?.trim() ?? "",
      sections: [...document.querySelectorAll("main section[id]")].map((section) => section.id),
    }));

    check("route responds with 200", response?.status() === 200, response?.status());
    check("lang and dir match the locale", html.lang === profile.locale && html.dir === (profile.locale === "ar" ? "rtl" : "ltr"), `${html.lang}/${html.dir}`);
    check("exactly one h1", html.h1Count === 1, html.h1Count);
    check("hero headline is rendered", html.h1Text.length > 3, html.h1Text);
    check("all seven chapters are present", SECTIONS.every((id) => html.sections.includes(id)), html.sections.join(","));
    check("no heavy video is requested", videoRequests.length === 0, videoRequests.join(","));
    check("no page errors", pageErrors.length === 0, pageErrors.join(" | "));
    check("no console errors", consoleErrors.length === 0, consoleErrors.join(" | "));
    check("no failed responses", failedResponses.length === 0, failedResponses.join(" | "));

    const layout = await page.evaluate(() => {
      const box = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return {
          top: Math.round(rect.top + window.scrollY),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          bottom: Math.round(rect.bottom + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      };
      const overlaps = (a, b) =>
        Boolean(a && b) && a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;

      const title = box(".adc-corp-hero-title");
      const standfirst = box(".adc-corp-hero-standfirst");
      const headerNav = box(".adc-header-desktop-nav");
      const logo = box(".adc-header-logo");
      const heroMedia = box(".adc-corp-hero-media");
      const headings = [...document.querySelectorAll("h1,h2,h3,h4")].map((heading) => Number(heading.tagName[1]));
      const jumps = headings.filter((level, index) => index > 0 && level - headings[index - 1] > 1);

      const plates = [...document.querySelectorAll(".adc-corp-plate")].map((plate) => ({
        code: plate.querySelector(".adc-corp-plate-code")?.textContent ?? "",
        format: plate.querySelector(".adc-corp-plate-format")?.textContent ?? "",
        width: Math.round(plate.getBoundingClientRect().width),
        height: Math.round(plate.getBoundingClientRect().height),
        tone: plate.getAttribute("data-tone"),
      }));

      const images = [...document.querySelectorAll("main img")].map((image) => ({
        src: image.currentSrc ? new URL(image.currentSrc).pathname : null,
        alt: image.getAttribute("alt") ?? "",
        hidden: image.getAttribute("aria-hidden"),
        loaded: image.complete && image.naturalWidth > 0,
        width: image.naturalWidth,
      }));

      const anchors = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => {
        const id = anchor.getAttribute("href").slice(1);
        return { href: `#${id}`, target: Boolean(document.getElementById(id)) };
      });

      return {
        overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        overlaps: { titleStandfirst: overlaps(title, standfirst), navLogo: overlaps(headerNav, logo) },
        titleInsideHero: Boolean(title && heroMedia) && title.top >= heroMedia.top && title.bottom <= heroMedia.bottom + 2,
        headingJumps: jumps.length,
        anchors,
        plates,
        images,
        hiddenReveals: [...document.querySelectorAll("[data-corp-reveal]")].filter(
          (element) => Number.parseFloat(getComputedStyle(element).opacity) < 0.9
        ).length,
        sectionHeights: [...document.querySelectorAll("main > section")].map((section) => ({
          id: section.id || "hero",
          height: Math.round(section.getBoundingClientRect().height),
        })),
      };
    });

    record.layout = layout;

    check("no horizontal overflow", layout.overflow <= 1, `${layout.overflow}px`);
    check("hero title does not overlap the standfirst", !layout.overlaps.titleStandfirst);
    check("header navigation does not overlap the logo", !layout.overlaps.navLogo);
    check("hero title stays inside the hero media", layout.titleInsideHero);
    check("no heading level jumps", layout.headingJumps === 0, layout.headingJumps);
    check("every in-page anchor resolves", layout.anchors.every((anchor) => anchor.target), JSON.stringify(layout.anchors.filter((a) => !a.target)));
    check("six media slots are present", layout.plates.length + layout.images.length === 6, `plates=${layout.plates.length} images=${layout.images.length}`);
    if (layout.plates.length > 0) {
      check(
        "each plate carries a slot code and target ratio",
        layout.plates.every((plate) => plate.code.length >= 3 && /^\d+:\d+$/.test(plate.format)),
        JSON.stringify(layout.plates.map((plate) => `${plate.code} ${plate.format}`))
      );
      check(
        "plate boxes have a real size",
        layout.plates.every((plate) => plate.width > 60 && plate.height > 60),
        JSON.stringify(layout.plates.map((plate) => `${plate.width}x${plate.height}`))
      );
    }
    check(
      "every informative photograph exposes an alt",
      layout.images.every((image) => image.hidden === "true" ? image.alt === "" : image.alt.length > 0),
      JSON.stringify(layout.images.filter((image) => image.hidden !== "true" && image.alt.length === 0))
    );

    // --- Typography: glyph ink vs declared line box, plus mask fit. ---
    const typography = await page.evaluate((lang) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const extremeSample = lang === "ar" ? "أإآءؤئ" : "ÀgjyÂ";
      const items = [];

      const measure = (element) => {
        const text = (element.textContent ?? "").replace(/\s+/g, " ").trim();
        if (!text) return null;
        const style = getComputedStyle(element);
        const fontSize = Number.parseFloat(style.fontSize);
        const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.2;
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
        const actual = ctx.measureText(text);
        const extreme = ctx.measureText(extremeSample);
        const ink = (actual.actualBoundingBoxAscent || 0) + (actual.actualBoundingBoxDescent || 0);
        const inkExtreme = (extreme.actualBoundingBoxAscent || 0) + (extreme.actualBoundingBoxDescent || 0);
        const rect = element.getBoundingClientRect();
        return {
          cls: String(element.className).split(" ").filter(Boolean).slice(0, 2).join("."),
          tag: element.tagName,
          text: text.slice(0, 24),
          fontSize: Math.round(fontSize * 10) / 10,
          lineHeight: Math.round(lineHeight * 10) / 10,
          ink: Math.round(ink * 10) / 10,
          inkExtreme: Math.round(inkExtreme * 10) / 10,
          headroom: Math.round((lineHeight - ink) * 10) / 10,
          ratio: Math.round((lineHeight / ink) * 100) / 100,
          lines: Math.max(1, Math.round(rect.height / lineHeight)),
        };
      };

      [...document.querySelectorAll("main h1, main h2, main h3, main h4")].forEach((element) => {
        const item = measure(element);
        if (item) items.push(item);
      });

      const masks = [...document.querySelectorAll(".adc-corp-hero-line")].map((mask) => {
        const inner = mask.firstElementChild;
        const style = getComputedStyle(inner);
        const fontSize = Number.parseFloat(style.fontSize);
        const lineHeight = Number.parseFloat(style.lineHeight);
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
        const text = (inner.textContent ?? "").trim();
        const metrics = ctx.measureText(text);
        const extreme = ctx.measureText(extremeSample);
        const ink = Math.max(
          (metrics.actualBoundingBoxAscent || 0) + (metrics.actualBoundingBoxDescent || 0),
          (extreme.actualBoundingBoxAscent || 0) + (extreme.actualBoundingBoxDescent || 0)
        );
        const maskRect = mask.getBoundingClientRect();
        const inkTop = maskRect.top + (lineHeight - ink) / 2;
        const inkBottom = inkTop + ink;
        return {
          text: text.slice(0, 20),
          maskHeight: Math.round(maskRect.height),
          lineHeight: Math.round(lineHeight * 10) / 10,
          ink: Math.round(ink * 10) / 10,
          clipTop: Math.round((maskRect.top - inkTop) * 10) / 10,
          clipBottom: Math.round((inkBottom - maskRect.bottom) * 10) / 10,
          fits: inkTop >= maskRect.top - 1 && inkBottom <= maskRect.bottom + 1,
        };
      });

      return { items, masks };
    }, profile.locale);

    record.typography = typography;

    const negativeExtreme = typography.items.filter((item) => item.lineHeight < item.inkExtreme - 0.5);
    check(
      "every title line box contains the tallest glyphs of its font",
      negativeExtreme.length === 0,
      JSON.stringify(negativeExtreme.map((item) => `${item.cls || item.tag}: line ${item.lineHeight} < ink ${item.inkExtreme}`))
    );

    const tight = profile.locale === "ar"
      ? typography.items.filter((item) => item.ratio < 1.12)
      : typography.items.filter((item) => item.headroom < 0.5);
    check(
      profile.locale === "ar" ? "Arabic titles keep 12% glyph headroom" : "Latin titles keep positive glyph headroom",
      tight.length === 0,
      JSON.stringify(tight.map((item) => `${item.cls || item.tag}: ratio ${item.ratio}, headroom ${item.headroom}px`))
    );

    check(
      "hero line masks do not clip glyphs",
      typography.masks.every((mask) => mask.fits),
      JSON.stringify(typography.masks.filter((mask) => !mask.fits))
    );

    // Contrast of key text blocks against their solid background.
    const contrastPairs = await page.evaluate(() => {
      const sample = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const style = getComputedStyle(element);
        let background = "rgba(0, 0, 0, 0)";
        let node = element;
        while (node && node !== document.documentElement) {
          const value = getComputedStyle(node).backgroundColor;
          if (value && !value.includes("rgba(0, 0, 0, 0)")) {
            background = value;
            break;
          }
          node = node.parentElement;
        }
        return { color: style.color, background, size: Number.parseFloat(style.fontSize) };
      };
      return {
        label: sample("#presentation .adc-corp-label"),
        body: sample("#presentation .adc-corp-present-copy p"),
        value: sample("#values .adc-corp-value p"),
        valueTitle: sample("#values .adc-corp-value h3"),
        partnerText: sample("#partnership .adc-corp-partner-text"),
        button: sample("#partnership .adc-corp-button"),
      };
    });

    for (const [name, pair] of Object.entries(contrastPairs)) {
      if (!pair) continue;
      const foreground = parseRgb(pair.color);
      const background = parseRgb(pair.background);
      if (!foreground || !background) continue;
      const ratio = contrastRatio(foreground, background);
      const threshold = pair.size >= 24 || (pair.size >= 18.66 && name.includes("Title")) ? 3 : 4.5;
      check(`contrast ${name} >= ${threshold}:1`, ratio >= threshold, `${ratio}:1 (font ${Math.round(pair.size)}px)`);
    }

    // Scroll through: reveals resolve, no overflow appears, plates stay complete.
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let index = 1; index <= 6; index += 1) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), Math.round((scrollHeight * index) / 6));
      await page.waitForTimeout(240);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(400);

    const afterScroll = await page.evaluate(() => ({
      hiddenReveals: [...document.querySelectorAll("[data-corp-reveal]")].filter(
        (element) => Number.parseFloat(getComputedStyle(element).opacity) < 0.9
      ).length,
      plates: document.querySelectorAll(".adc-corp-plate").length,
      media: document.querySelectorAll(".adc-corp-plate, main img").length,
      brokenImages: [...document.querySelectorAll("main img")].filter((image) => !image.complete || image.naturalWidth === 0).length,
      overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    }));

    check("all reveals become visible after scrolling", afterScroll.hiddenReveals === 0, afterScroll.hiddenReveals);
    check("all media slots remain in the document", afterScroll.media === 6, afterScroll.media);
    check("no photograph is broken after scrolling", afterScroll.brokenImages === 0, afterScroll.brokenImages);
    check("no overflow introduced while scrolling", afterScroll.overflow <= 1, `${afterScroll.overflow}px`);

    // Mobile menu behaviour.
    if (profile.isMobile) {
      const toggle = page.locator(".adc-header-toggle");
      await toggle.click();
      await page.waitForTimeout(220);
      const menuOpen = await page.evaluate(() => {
        const menu = document.getElementById("adc-site-mobile-menu");
        return {
          visible: menu ? !menu.hasAttribute("hidden") && menu.getBoundingClientRect().height > 0 : false,
          links: menu ? [...menu.querySelectorAll("a")].filter(a => a.getClientRects().length > 0).length : 0,
          expanded: document.querySelector(".adc-header-toggle")?.getAttribute("aria-expanded"),
          hasCurrent: Boolean(menu?.querySelector('[aria-current="page"]')),
        };
      });
      check("mobile menu opens with all links", menuOpen.visible && menuOpen.links === 5, JSON.stringify(menuOpen));
      check("mobile menu marks the current page", menuOpen.hasCurrent);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(180);
      const menuClosed = await page.evaluate(() => {
        const menu = document.getElementById("adc-site-mobile-menu");
        return {
          hidden: menu?.hasAttribute("hidden"),
          expanded: document.querySelector(".adc-header-toggle")?.getAttribute("aria-expanded"),
          focusOnToggle: document.activeElement?.classList.contains("adc-header-toggle"),
        };
      });
      check("Escape closes the menu and returns focus", menuClosed.hidden && menuClosed.expanded === "false" && menuClosed.focusOnToggle, JSON.stringify(menuClosed));

      const tapTargets = await page.evaluate(() => {
        const selectors = [".adc-header-toggle", ".adc-header-language a", ".adc-corp-button"];
        return selectors.map((selector) => {
          const element = document.querySelector(selector);
          const rect = element?.getBoundingClientRect();
          return { selector, width: Math.round(rect?.width ?? 0), height: Math.round(rect?.height ?? 0) };
        });
      });
      record.tapTargets = tapTargets;
      check(
        "primary tap targets are at least 44 px high",
        tapTargets.every((target) => target.height >= 44 && target.width >= 24),
        JSON.stringify(tapTargets)
      );
    }

    if (profile.reduced) {
      check("reduced motion leaves content visible", layout.hiddenReveals === 0, layout.hiddenReveals);
      const transform = await page.evaluate(() => getComputedStyle(document.querySelector(".adc-corp-hero-line > span")).transform);
      check("reduced motion disables the hero line transform", transform === "none" || transform === "matrix(1, 0, 0, 1, 0, 0)", transform);
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(320);
    await page.screenshot({
      path: path.join(out, `${profile.name}-full.jpg`),
      fullPage: true,
      type: "jpeg",
      quality: profile.viewport.width >= 1024 ? 60 : 68,
    });
    await page.screenshot({
      path: path.join(out, `${profile.name}-top.jpg`),
      fullPage: false,
      type: "jpeg",
      quality: 80,
    });

    record.height = await page.evaluate(() => document.documentElement.scrollHeight);
  } catch (error) {
    failed = true;
    record.error = error.message;
    record.checks.push({ check: "scenario completed", ok: false, detail: error.message });
  } finally {
    await context.close();
  }

  record.console = { pageErrors, consoleErrors, failedResponses };
  records.push(record);
  console.log(
    JSON.stringify({
      profile: record.profile,
      ok: record.checks.every((entry) => entry.ok),
      height: record.height,
      failures: record.checks.filter((entry) => !entry.ok).map((entry) => `${entry.check}${entry.detail ? ` (${entry.detail})` : ""}`),
      error: record.error,
    })
  );
}

await browser.close();

await fs.writeFile(path.join(out, "validation.json"), JSON.stringify(records, null, 2));
console.log("Profiles:", records.length, "failed:", failed);
if (failed || records.length !== PROFILES.length) process.exitCode = 1;

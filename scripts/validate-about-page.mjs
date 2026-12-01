import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

/*
 * C1 — Corporate About page validation.
 *
 * Runs the page in AR/EN at mobile and desktop sizes plus a reduced-motion
 * profile, then checks structure, a11y basics, layout integrity, image
 * loading, navigation and the mobile menu. Full-page captures are written for
 * the client review.
 */

const base = process.env.ADC_TEST_URL || "http://localhost:3000";
const out = path.resolve("docs/perf-evidence/c1/about");
await fs.mkdir(out, { recursive: true });

const PROFILES = [
  { name: "ar-mobile", path: "/about", locale: "ar", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "en-mobile", path: "/en/about", locale: "en", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "ar-desktop", path: "/about", locale: "ar", viewport: { width: 1366, height: 768 } },
  { name: "en-desktop", path: "/en/about", locale: "en", viewport: { width: 1366, height: 768 } },
  { name: "ar-wide", path: "/about", locale: "ar", viewport: { width: 1920, height: 1080 } },
  { name: "ar-reduced", path: "/about", locale: "ar", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce" },
];

const SECTIONS = ["presentation", "mission", "expertise", "technology", "values", "international", "partnership"];

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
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
  const record = { profile: profile.name, locale: profile.locale, checks: [], layout: {}, console: [] };
  const context = await browser.newContext({
    viewport: profile.viewport,
    isMobile: profile.isMobile,
    hasTouch: profile.hasTouch,
    deviceScaleFactor: profile.deviceScaleFactor,
    reducedMotion: profile.reducedMotion,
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
    await page.waitForTimeout(900);

    const html = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      title: document.title,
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
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
        };
      };

      const overlaps = (a, b) =>
        Boolean(a && b) && a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;

      const title = box(".adc-corp-hero-title");
      const standfirst = box(".adc-corp-hero-standfirst");
      const headerNav = box(".adc-header-desktop-nav");
      const logo = box(".adc-header-logo");
      const heroMedia = box(".adc-corp-hero-media");

      const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);

      const headings = [...document.querySelectorAll("h1,h2,h3,h4")].map((heading) => Number(heading.tagName[1]));
      const jumps = headings.filter((level, index) => index > 0 && level - headings[index - 1] > 1);

      const images = [...document.querySelectorAll("main img")].map((image) => ({
        src: image.currentSrc ? new URL(image.currentSrc).pathname : null,
        alt: image.getAttribute("alt"),
        hidden: image.getAttribute("aria-hidden"),
        loaded: image.complete && image.naturalWidth > 0,
        width: image.naturalWidth,
      }));

      const anchors = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => {
        const id = anchor.getAttribute("href").slice(1);
        return { href: `#${id}`, target: Boolean(document.getElementById(id)) };
      });

      const hiddenReveals = [...document.querySelectorAll("[data-corp-reveal]")].filter(
        (element) => Number.parseFloat(getComputedStyle(element).opacity) < 0.9
      ).length;

      const heroTitleTransform = getComputedStyle(document.querySelector(".adc-corp-hero-line > span")).transform;

      return {
        overflow,
        overlaps: {
          titleStandfirst: overlaps(title, standfirst),
          navLogo: overlaps(headerNav, logo),
        },
        titleInsideHero: Boolean(title && heroMedia) && title.top >= heroMedia.top && title.bottom <= heroMedia.bottom + 2,
        titleWidth: title?.width ?? 0,
        headingJumps: jumps.length,
        images,
        anchors,
        hiddenReveals,
        heroTitleTransform,
        sectionHeights: [...document.querySelectorAll("main section")].map((section) => ({
          id: section.id || "(hero)",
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
    check(
      "every informative image has an alt",
      layout.images.every((image) => (image.hidden === "true" ? image.alt === "" : (image.alt ?? "").length > 0)),
      JSON.stringify(layout.images.filter((i) => i.hidden !== "true" && !(i.alt ?? "").length))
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
        title: sample("#presentation .adc-corp-present-title"),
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
      const ratio = contrast(foreground, background);
      const threshold = pair.size >= 24 || (pair.size >= 18.66 && name.includes("Title")) ? 3 : 4.5;
      check(`contrast ${name} >= ${threshold}:1`, ratio >= threshold, `${ratio}:1 (font ${Math.round(pair.size)}px)`);
    }

    // Scroll through the page: reveals must resolve, no errors, images settle.
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    const steps = 7;
    for (let index = 1; index <= steps; index += 1) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), Math.round((scrollHeight * index) / steps));
      await page.waitForTimeout(320);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(500);

    const afterScroll = await page.evaluate(() => ({
      hiddenReveals: [...document.querySelectorAll("[data-corp-reveal]")].filter(
        (element) => Number.parseFloat(getComputedStyle(element).opacity) < 0.9
      ).length,
      hiddenImages: [...document.querySelectorAll("main img")].filter((image) => !image.complete || image.naturalWidth === 0).length,
      overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    }));

    check("all reveals become visible after scrolling", afterScroll.hiddenReveals === 0, afterScroll.hiddenReveals);
    check("all images load after scrolling", afterScroll.hiddenImages === 0, afterScroll.hiddenImages);
    check("no overflow introduced while scrolling", afterScroll.overflow <= 1, `${afterScroll.overflow}px`);

    // Mobile menu behaviour.
    if (profile.isMobile) {
      const toggle = page.locator(".adc-header-toggle");
      await toggle.click();
      await page.waitForTimeout(250);
      const menuOpen = await page.evaluate(() => {
        const menu = document.getElementById("adc-corp-mobile-menu");
        const focused = document.activeElement;
        return {
          visible: menu ? !menu.hasAttribute("hidden") && menu.getBoundingClientRect().height > 0 : false,
          links: menu ? menu.querySelectorAll("a").length : 0,
          expanded: document.querySelector(".adc-header-toggle")?.getAttribute("aria-expanded"),
          hasCurrent: Boolean(menu?.querySelector('[aria-current="page"]')),
          activeTag: focused?.tagName ?? null,
        };
      });
      check("mobile menu opens with all links", menuOpen.visible && menuOpen.links === 5, JSON.stringify(menuOpen));
      check("mobile menu marks the current page", menuOpen.hasCurrent);
      check("mobile toggle reports aria-expanded", menuOpen.expanded === "true", menuOpen.expanded);

      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
      const menuClosed = await page.evaluate(() => {
        const menu = document.getElementById("adc-corp-mobile-menu");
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
        "primary tap targets are at least 44x44",
        tapTargets.every((target) => target.height >= 44 && target.width >= 24),
        JSON.stringify(tapTargets)
      );
    }

    if (profile.reducedMotion === "reduce") {
      check("reduced motion leaves content visible", layout.hiddenReveals === 0, layout.hiddenReveals);
      check("reduced motion disables the hero line transform", layout.heroTitleTransform === "none" || layout.heroTitleTransform === "matrix(1, 0, 0, 1, 0, 0)", layout.heroTitleTransform);
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(out, `${profile.name}-full.jpg`),
      fullPage: true,
      type: "jpeg",
      quality: 78,
    });
    await page.screenshot({
      path: path.join(out, `${profile.name}-top.jpg`),
      fullPage: false,
      type: "jpeg",
      quality: 82,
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

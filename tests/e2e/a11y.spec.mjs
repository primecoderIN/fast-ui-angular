// Real Chromium Playwright accessibility (axe-core WCAG 2.0/2.1 AA) & interaction matrix
// covering Docs Home and all 11 Full Playground sections in Light LTR, Dark LTR, and Light RTL,
// plus interactive verification of TimeSliders, ColorPicker 2D board, Tour spotlight, Carousel, and RichTextEditor Link.
import { existsSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.join(import.meta.dirname, "..", "..");
const SITE_DIR = path.join(ROOT, "site-dist", "browser");
const AXE_SOURCE = readFileSync(path.join(ROOT, "node_modules", "axe-core", "axe.min.js"), "utf8");

if (!existsSync(path.join(SITE_DIR, "index.html"))) {
  console.error("site-dist/browser/index.html not found. Run `npm run build:site` first.");
  process.exit(1);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  let cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);
  if (cleanUrl === "/fast-ui-angular" || cleanUrl.startsWith("/fast-ui-angular/")) {
    cleanUrl = cleanUrl.slice("/fast-ui-angular".length) || "/";
  }
  let filePath = path.join(SITE_DIR, cleanUrl === "/" ? "index.html" : cleanUrl);
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!existsSync(filePath)) filePath = path.join(SITE_DIR, "index.html");
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
  res.end(readFileSync(filePath));
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const browser = await chromium.launch();
let failures = 0;

async function auditPage(label, url, setup) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  if (setup) await setup(page);
  await page.waitForTimeout(300);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  await page.addScriptTag({ content: AXE_SOURCE });
  const results = await page.evaluate(async () => {
    // @ts-ignore axe injected globally
    return window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    });
  });

  const violations = results.violations;
  if (errors.length > 0 || overflow > 0 || violations.length > 0) {
    failures++;
    console.error(
      `FAIL [${label}]: errors=${errors.length}, overflow=${overflow}px, axe_violations=${violations.length}`,
    );
    for (const e of errors) console.error("  ", e);
    for (const v of violations) {
      console.error(`  - [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
      for (const n of v.nodes.slice(0, 3)) {
        console.error(`      target=${JSON.stringify(n.target)} summary=${n.failureSummary?.replace(/\s+/g, " ")}`);
      }
    }
  } else {
    console.log(
      `PASS [${label}]: 0 axe WCAG AA violations, 0 console errors, 0px overflow (${results.passes.length} rules passed)`,
    );
  }

  await page.close();
}

const enableDark = async (page) => {
  await page.locator('header button[aria-label*="dark mode"]').first().click();
};
const enableRtl = async (page) => {
  await page.locator('header button[aria-label*="right-to-left"], header button[aria-label*="RTL"]').first().click();
};

try {
  await auditPage("Home — Light LTR", `${baseUrl}/`);
  await auditPage("Home — Dark LTR", `${baseUrl}/`, enableDark);
  await auditPage("Home — Light RTL", `${baseUrl}/`, enableRtl);
  await auditPage("Full Playground (184 components + 29 signals) — Light LTR", `${baseUrl}/#playground/all`);
  await auditPage("Full Playground — Dark LTR", `${baseUrl}/#playground/all`, enableDark);
  await auditPage("Full Playground — Light RTL", `${baseUrl}/#playground/all`, enableRtl);

  // Interactive E2E verification across flagship upgraded components
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Royal Indigo" }).click();
  await page.waitForFunction(
    () => getComputedStyle(document.documentElement).getPropertyValue("--fast-primary").trim() === "#4f46e5",
    { timeout: 5000 },
  );

  await page.getByRole("button", { name: "Trigger Toast" }).click();
  await page.waitForFunction(
    () => document.querySelector("fast-app-toaster")?.textContent?.includes("Royal Indigo") === true,
    { timeout: 5000 },
  );

  await page.getByRole("button", { name: "Open Dialog" }).click();
  await page.locator('[role="dialog"]').waitFor({ state: "visible", timeout: 5000 });
  await page.keyboard.press("Escape");
  await page.locator('[role="dialog"]').waitFor({ state: "hidden", timeout: 5000 });

  const llms = await page.evaluate(async () => (await fetch("/llms.txt")).status);
  if (llms !== 200) throw new Error(`Expected /llms.txt 200, got ${llms}`);

  // Full Playground interactive parity checks
  await page.goto(`${baseUrl}/#playground/all`, { waitUntil: "networkidle" });

  // 1. DateTimePicker TimeSliders popover in CDK overlay
  await page.locator('fast-date-time-picker[aria-label="Time with sliders"] button').first().click();
  const timeSliders = page.locator('.cdk-overlay-container input[type="range"]');
  await timeSliders.first().waitFor({ state: "visible", timeout: 5000 });
  const sliderCount = await timeSliders.count();
  if (sliderCount < 3) throw new Error(`Expected 3 time sliders (H/M/S), got ${sliderCount}`);
  await page.keyboard.press("Escape");

  // 2. ColorPicker popover with 2D saturation/brightness board
  await page.locator("fast-color-picker button").first().click();
  await page.locator('.cdk-overlay-container [role="slider"]').first().waitFor({ state: "visible", timeout: 5000 });
  await page.keyboard.press("Escape");

  // 3. Tour spotlight progression
  await page.getByRole("button", { name: "Start Tour" }).click();
  const tourStep1 = page.locator('[role="dialog"]').filter({ hasText: "Welcome to fast-ui-angular" });
  await tourStep1.waitFor({ state: "visible", timeout: 5000 });
  await tourStep1.getByRole("button", { name: "Next", exact: true }).click();
  const tourStep2 = page.locator('[role="dialog"]').filter({ hasText: "Try Dark Mode & RTL" });
  await tourStep2.waitFor({ state: "visible", timeout: 5000 });
  await tourStep2.getByRole("button", { name: "Finish", exact: true }).click();

  // 4. Carousel multi-slide navigation
  await page.locator('fast-carousel button[aria-label="Next slide"]').click();
  await page.waitForTimeout(150);
  const dotCurrent = await page.locator('fast-carousel button[aria-current="true"]').getAttribute("aria-label");
  if (!dotCurrent?.includes("2")) throw new Error(`Expected carousel active dot 2, got ${dotCurrent}`);

  // 5. RichTextEditor Link toolbar button opens inline URL bar
  await page.locator('fast-rich-text-editor button[aria-label="Link"]').first().click();
  await page
    .locator('fast-rich-text-editor input[aria-label="Link address"]')
    .first()
    .waitFor({ state: "visible", timeout: 5000 });

  // 6. ImageLightbox opens dialog and closes on Escape
  await page.getByRole("button", { name: "Open ImageLightbox" }).click();
  await page.locator('fast-image-lightbox [role="dialog"]').waitFor({ state: "visible", timeout: 5000 });
  await page.keyboard.press("Escape");
  await page.locator('fast-image-lightbox [role="dialog"]').waitFor({ state: "hidden", timeout: 5000 });

  // 7. Card-level playground search filter
  await page.locator('input[placeholder*="Filter 184"]').fill("Slider");
  await page.waitForTimeout(200);
  const count = await page.locator("site-demo-card fast-card > div").count();
  if (count < 1 || count > 3) throw new Error(`Expected card-level filter to isolate Slider cards, got ${count}`);

  console.log(
    "PASS [Interactive E2E]: tenant branding, toast, dialog Escape, TimeSliders, ColorPicker 2D board, Tour spotlight, Carousel, RichTextEditor Link, ImageLightbox Escape, /llms.txt, and card-level search verified",
  );
  await page.close();

  // Storybook smoke verification when static Storybook is assembled into site-dist/browser/storybook/.
  if (existsSync(path.join(SITE_DIR, "storybook", "index.html"))) {
    const sbPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const sbErrors = [];
    sbPage.on("pageerror", (e) => sbErrors.push(`pageerror: ${e.message}`));
    sbPage.on("console", (m) => {
      if (m.type() === "error") sbErrors.push(`console.error: ${m.text()}`);
    });

    await sbPage.goto(`${baseUrl}/storybook/`, { waitUntil: "networkidle" });
    await sbPage.locator("nav, #storybook-explorer-tree").first().waitFor({ state: "visible", timeout: 10000 });

    const sbChecks = [
      ["components-button--docs", "docs"],
      ["components-button--playground", "story"],
      ["components-button--interactions", "story"],
      ["components-rating--playground", "story"],
      ["foundations-colors--palette", "story"],
      ["patterns-datatable--playground", "story"],
      ["patterns-datatable--declarative-enterprise", "story"],
      ["patterns-treeview--playground", "story"],
      ["patterns-datetimepicker--time", "story"],
      ["patterns-datetimepicker--time-interactions", "story"],
      ["patterns-treetable--playground", "story"],
      ["patterns-virtuallist--playground", "story"],
      ["patterns-imagelightbox--playground", "story"],
      ["patterns-passwordfield--playground", "story"],
      ["patterns-currencyfield--playground", "story"],
      ["patterns-formenterprisefields--playground", "story"],
      ["patterns-aichat--playground", "story"],
      ["patterns-enterpriseadmin--playground", "story"],
      ["components-utilitydirectives--playground", "story"],
      ["signals-overview--theme-and-environment", "story"],
      ["patterns-charts-areachart--playground", "story"],
      ["patterns-form-fields-formtextfield--playground", "story"],
      ["guides-getting-started--docs", "docs"],
    ];
    const v11AxeStoryIds = new Set([
      "patterns-datatable--declarative-enterprise",
      "patterns-treetable--playground",
      "patterns-virtuallist--playground",
      "patterns-imagelightbox--playground",
      "patterns-passwordfield--playground",
      "patterns-currencyfield--playground",
      "patterns-formenterprisefields--playground",
      "patterns-aichat--playground",
      "patterns-enterpriseadmin--playground",
      "components-utilitydirectives--playground",
    ]);
    let v11AxeChecked = 0;
    for (const [id, viewMode] of sbChecks) {
      await sbPage.goto(`${baseUrl}/storybook/iframe.html?id=${id}&viewMode=${viewMode}`, {
        waitUntil: "networkidle",
      });
      await sbPage.waitForTimeout(300);
      const textLen = await sbPage.evaluate(() => (document.body.innerText || "").trim().length);
      if (textLen === 0) sbErrors.push(`Empty Storybook render for ${id} (${viewMode})`);
      if (v11AxeStoryIds.has(id)) {
        await sbPage.addScriptTag({ content: AXE_SOURCE });
        const axeRes = await sbPage.evaluate(async () => {
          // @ts-ignore axe injected globally
          return window.axe.run("#storybook-root", {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
            rules: {
              region: { enabled: false },
              "landmark-one-main": { enabled: false },
              "page-has-heading-one": { enabled: false },
            },
          });
        });
        v11AxeChecked++;
        for (const v of axeRes.violations) {
          sbErrors.push(
            `Storybook axe [${id}] [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes) ${v.nodes[0]?.failureSummary?.replace(/\s+/g, " ") ?? ""}`,
          );
        }
      }
    }

    if (sbErrors.length > 0) {
      failures++;
      console.error(`FAIL [Storybook Smoke & v1.1 Axe]: ${sbErrors.length} error(s)`);
      for (const e of sbErrors) console.error("  ", e);
    } else {
      console.log(
        `PASS [Storybook Smoke & v1.1 Axe]: manager + ${sbChecks.length} story/docs iframes rendered cleanly (${v11AxeChecked} v1.1 stories passed axe-core WCAG AA)`,
      );
    }
    await sbPage.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures > 0) process.exit(1);

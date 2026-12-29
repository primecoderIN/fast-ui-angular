import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getChartPalette, heatmapGradient } from "../../projects/fast-ui/core/theme/chart-palette";
import { createTheme } from "../../projects/fast-ui/core/theme/create-theme";
import { brandingToCss } from "../../projects/fast-ui/core/theme/tenant-branding";
import { TOKEN_NAMES } from "../../projects/fast-ui/core/theme/token-names";

const ROOT = path.join(import.meta.dirname, "..", "..");

describe("createTheme and tenant branding", () => {
  it("generates all 161 design tokens", () => {
    expect(TOKEN_NAMES.length).toBe(161);
    expect(TOKEN_NAMES).toContain("primary");
    expect(TOKEN_NAMES).toContain("radius-md");
    expect(TOKEN_NAMES).toContain("chart-1");
  });

  it("derives light and dark tenant branding rules and rejects unsafe CSS", () => {
    const css = brandingToCss({ primary: "#4f46e5", onPrimary: "#ffffff" });
    expect(css).toContain("--fast-primary: #4f46e5;");
    expect(css).toContain("--fast-on-primary: #ffffff;");
    expect(css).toContain(':root:root[data-theme="dark"]');

    expect(brandingToCss({ primary: "red; body{display:none}" })).toBeNull();
    expect(brandingToCss({ primary: "url(javascript:alert(1))" })).toBeNull();
  });

  it("creates valid theme CSS and reports ignored unknown or unsafe tokens", () => {
    const theme = createTheme({
      branding: { primary: "#059669", onPrimary: "#ffffff" },
      tokens: { "radius-md": "10px" },
      light: { surface: "#ffffff" },
      dark: { surface: "#111827" },
    });
    expect(theme.ignored).toEqual([]);
    expect(theme.css).toContain("--fast-radius-md: 10px;");
    expect(theme.css).toContain("--fast-surface: #ffffff;");
    expect(theme.css).toContain("--fast-surface: #111827;");

    const bad = createTheme({
      tokens: { "radius-md": "10px; color: red" },
      light: { nonexistent: "#000" } as Record<string, string>,
    });
    expect(bad.ignored).toContain("tokens.radius-md");
    expect(bad.ignored).toContain("light.nonexistent");
  });

  it("exposes light/dark chart palettes and RTL heatmap gradient", () => {
    const light = getChartPalette("light");
    const dark = getChartPalette("dark");
    expect(light.series.length).toBe(5);
    expect(dark.grid).not.toBe(light.grid);
    expect(heatmapGradient(light, "ltr")).toContain("to right");
    expect(heatmapGradient(light, "rtl")).toContain("to left");
  });

  it('supports subtree [data-theme="dark"] and [data-theme="light"] scoping in tokens.css and createTheme()', () => {
    const tokensCss = readFileSync(path.join(ROOT, "projects", "fast-ui", "src", "styles", "tokens.css"), "utf8");
    expect(tokensCss).toContain('[data-theme="light"]');
    expect(tokensCss).toContain('[data-theme="dark"]');

    const theme = createTheme({
      branding: { primary: "#4f46e5", onPrimary: "#ffffff" },
      light: { surface: "#ffffff" },
      dark: { surface: "#111827" },
    });
    expect(theme.css).toContain('[data-theme="light"]');
    expect(theme.css).toContain('[data-theme="dark"]');
  });

  it("foundation-additive.css keeps default Tailwind CSS 4 scales alongside --fast-* design tokens", () => {
    const tmp = mkdtempSync(path.join(os.tmpdir(), "fast-ui-additive-"));
    try {
      const sampleHtml = path.join(tmp, "sample.html");
      const inputCss = path.join(tmp, "input.css");
      const outputCss = path.join(tmp, "output.css");
      const additivePath = path
        .join(ROOT, "projects", "fast-ui", "src", "styles", "foundation-additive.css")
        .replace(/\\/g, "/");
      const twCssPath = path.join(ROOT, "node_modules", "tailwindcss", "index.css").replace(/\\/g, "/");

      writeFileSync(
        sampleHtml,
        `<div class="bg-primary text-fg-secondary shadow-card bg-slate-500 text-sm rounded-2xl shadow-xs"></div>`,
      );
      writeFileSync(inputCss, `@import "${twCssPath}";\n@import "${additivePath}";\n@source "./sample.html";\n`);

      const twBin = path.join(ROOT, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
      execFileSync(process.execPath, [twBin, "--input", inputCss, "--output", outputCss], {
        cwd: ROOT,
        stdio: "pipe",
      });

      const compiled = readFileSync(outputCss, "utf8");
      // Fast UI design tokens are present
      expect(compiled).toContain(".bg-primary");
      expect(compiled).toContain(".text-fg-secondary");
      expect(compiled).toContain(".shadow-card");
      // Default Tailwind v4 scales are preserved
      expect(compiled).toContain(".bg-slate-500");
      expect(compiled).toContain(".text-sm");
      expect(compiled).toContain(".rounded-2xl");
      expect(compiled).toContain(".shadow-xs");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 20_000);
});

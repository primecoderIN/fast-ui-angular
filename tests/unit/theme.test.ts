import { describe, expect, it } from "vitest";
import { getChartPalette, heatmapGradient } from "../../projects/fast-ui/core/theme/chart-palette";
import { createTheme } from "../../projects/fast-ui/core/theme/create-theme";
import { brandingToCss } from "../../projects/fast-ui/core/theme/tenant-branding";
import { TOKEN_NAMES } from "../../projects/fast-ui/core/theme/token-names";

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
});

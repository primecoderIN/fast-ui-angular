// Dedicated security test suite: URL scheme validation, CSS injection defense in runtime themes
// and tenant branding, and static source invariants across all library files.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTheme } from "../../projects/fast-ui/core/theme/create-theme";
import { brandingToCss } from "../../projects/fast-ui/core/theme/tenant-branding";
import { isSafeUrl } from "../../projects/fast-ui/core/utils/safe-url";

const ROOT = path.join(import.meta.dirname, "..", "..");
const LIB_SRC = path.join(ROOT, "projects", "fast-ui");

const collectTsFiles = (dir: string, acc: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTsFiles(full, acc);
    else if (entry.name.endsWith(".ts")) acc.push(full);
  }
  return acc;
};

describe("isSafeUrl URL scheme sanitizer", () => {
  it("allows safe web, mailto, tel, and relative URLs", () => {
    const allowed = [
      "https://example.com",
      "https://example.com/orders/1042?tab=items#summary",
      "http://localhost:4200/dashboard",
      "HTTP://EXAMPLE.COM/UPPER",
      "mailto:hello@example.com",
      "tel:+15551234567",
      "/settings/profile",
      "/settings?tab=billing#cards",
      "./docs/intro",
      "../overview",
      "#section-2",
      "?page=3",
      "docs/getting-started",
    ];
    for (const url of allowed) {
      expect(isSafeUrl(url), `expected safe: ${url}`).toBe(true);
    }
  });

  it("blocks dangerous schemes, control-char obfuscation, and protocol-relative URLs", () => {
    const blocked = [
      "",
      "   ",
      null,
      undefined,
      "javascript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "  javascript:alert(1)",
      "java\tscript:alert(1)",
      "java\nscript:alert(1)",
      "java\rscript:alert(1)",
      "\u0000javascript:alert(1)",
      "vbscript:msgbox(1)",
      "data:text/html,<script>alert(1)</script>",
      "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
      "blob:https://example.com/1234",
      "file:///etc/passwd",
      "//evil.example/phish",
      "\\\\evil.example\\share",
      "custom-evil:payload",
      ":odd-colon-prefix",
    ];
    for (const url of blocked) {
      expect(isSafeUrl(url), `expected blocked: ${String(url)}`).toBe(false);
    }
  });
});

describe("CSS injection defense in createTheme() and brandingToCss()", () => {
  it("ignores CSS syntax breakouts, url(), image-set(), @import, and </style> tags in createTheme()", () => {
    const payloads = [
      "red; } body { background: url(https://evil.example/exfil)",
      "url(https://evil.example/a.png)",
      "image-set(url(x.png) 1x)",
      "expression(alert(1))",
      "@import url('https://evil.example/x.css')",
      "red /* comment breakout */",
      "#fff</style><script>alert(1)</script>",
      '"unbalanced',
      "red\ncolor: blue",
    ];
    for (const payload of payloads) {
      const theme = createTheme({
        light: { primary: payload },
        tokens: { "font-family": payload, "radius-md": payload },
      });
      expect(theme.css, `payload leaked into CSS: ${payload}`).toBe("");
      expect(theme.ignored).toContain("light.primary");
      expect(theme.ignored).toContain("tokens.font-family");
      expect(theme.ignored).toContain("tokens.radius-md");
    }
  });

  it("ignores unknown/injected token names in createTheme()", () => {
    const theme = createTheme({
      tokens: {
        // Intentionally testing untrusted runtime input
        ...({ "evil; } body { display: none": "#0f766e" } as Record<string, string>),
      },
    });
    expect(theme.css).toBe("");
    expect(theme.ignored.length).toBe(1);
  });

  it("returns null from brandingToCss() on CSS injection payloads in any brand shade", () => {
    expect(brandingToCss({ primary: "#0f766e; } body { display: none" })).toBeNull();
    expect(brandingToCss({ primary: "url(https://evil.example/x)" })).toBeNull();
    expect(brandingToCss({ primary: "#0f766e", onPrimary: "#fff</style><script>alert(1)</script>" })).toBeNull();
    expect(brandingToCss({ primary: "#0f766e", primaryHover: "expression(alert(1))" })).toBeNull();
    expect(brandingToCss({ primary: "#0f766e", primaryText: "#000 /* comment */" })).toBeNull();
    const theme = createTheme({ branding: { primary: "#0f766e; } body { color: red" } });
    expect(theme.css).toBe("");
    expect(theme.ignored).toContain("branding");
  });
});

describe("static library security invariants", () => {
  it("contains zero dangerous DOM/code-execution sinks across projects/fast-ui", () => {
    const violations: string[] = [];
    const forbidden: [string, RegExp][] = [
      ["innerHTML", /\[innerHTML\]|\.innerHTML\s*=/],
      ["outerHTML", /\.outerHTML\s*=/],
      ["document.write", /\bdocument\.write\b/],
      ["eval", /\beval\s*\(/],
      ["new Function", /\bnew\s+Function\b/],
      ["bypassSecurityTrust*", /\bbypassSecurityTrust\w*\b/],
      ["insertAdjacentHTML", /\.insertAdjacentHTML\s*\(/],
    ];
    for (const file of collectTsFiles(LIB_SRC)) {
      const text = readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file).replace(/\\/g, "/");
      for (const [label, re] of forbidden) {
        if (re.test(text)) violations.push(`${rel}: uses forbidden sink ${label}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero raw unsanitized [attr.href] bindings and zero $any() template escape hatches across projects/fast-ui", () => {
    const violations: string[] = [];
    for (const file of collectTsFiles(LIB_SRC)) {
      const text = readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file).replace(/\\/g, "/");
      if (/\$any\s*\(/.test(text)) {
        violations.push(`${rel}: uses $any() cast in template`);
      }
      for (const m of text.matchAll(/\[attr\.href\]="([^"]+)"/g)) {
        const expr = m[1] ?? "";
        if (/\b(item\.href|href\(\)|crumb\.href|child\.href|link\.href)\b/.test(expr)) {
          violations.push(`${rel}: raw unsanitized [attr.href]="${expr}" (route through isSafeUrl/resolveHref)`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

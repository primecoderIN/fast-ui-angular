import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, waitFor } from "storybook/test";
import { createTheme, FastButtonComponent, FastTagComponent, type TokenValues } from "@primecoderin/fast-ui-angular";

const readToken = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** A theme made once, outside any component, and passed to `provideFastUi({ theme })` or `<fast-design-system-provider [theme]>`. */
const sampleTheme = createTheme({
  branding: { primary: "#0b5fff", onPrimary: "#ffffff" },
  tokens: { "font-family": "Georgia, serif" },
  light: { surface: "#f8fafc" },
  dark: { surface: "#0b1220" },
});

/** `surfce` is an unknown token name and `fg` attempts to break out of its CSS rule; both are discarded safely. */
const rejectedTheme = createTheme({
  tokens: { fg: "teal; } body { display: none", surfce: "red" } as TokenValues,
});

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/** Stubs `window.matchMedia` for `(prefers-color-scheme: dark)` so `themeMode="system"` can be verified deterministically. */
const stubSystemScheme = (initiallyDark: boolean) => {
  const original = window.matchMedia.bind(window);
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  let isDark = initiallyDark;
  const darkQuery = {
    media: DARK_SCHEME_QUERY,
    get matches() {
      return isDark;
    },
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
  };
  window.matchMedia = (query: string) =>
    query === DARK_SCHEME_QUERY ? (darkQuery as unknown as MediaQueryList) : original(query);
  return {
    setDark: (value: boolean) => {
      isDark = value;
      const event = { matches: isDark, media: DARK_SCHEME_QUERY } as MediaQueryListEvent;
      listeners.forEach((listener) => {
        listener(event);
      });
    },
    restore: () => {
      window.matchMedia = original;
    },
  };
};

let systemScheme: ReturnType<typeof stubSystemScheme> | undefined;

const meta: Meta = {
  title: "Foundations/Theming",
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastTagComponent] })],
  render: () => ({
    template: `
      <div class="flex max-w-2xl flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-4 text-fg">
        <fast-button variant="primary">Primary</fast-button>
        <fast-button variant="outline">Outline</fast-button>
        <fast-tag tone="brand">12 projects</fast-tag>
        <span class="text-body-sm">Set in the theme's font and surface token.</span>
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        component: [
          "`createTheme()` produces a validated runtime stylesheet with tenant branding, shared tokens, and light/dark",
          'overrides. Attach it via `provideFastUi({ theme, nonce })` or `<fast-design-system-provider [theme]="theme" [nonce]="nonce">`.',
          "",
          "```ts",
          "const theme = createTheme({",
          '  branding: { primary: "#0b5fff", onPrimary: "#ffffff" },',
          '  tokens: { "font-family": "Georgia, serif" },',
          '  light: { surface: "#f8fafc" },',
          '  dark: { surface: "#0b1220" },',
          "});",
          "```",
          "",
          "Unknown token names or unsafe CSS values are omitted and recorded in `theme.ignored`.",
          "`themeMode` supports `light`, `dark`, and `system`; `density` supports `compact`, `comfortable`, and `spacious`;",
          "and `nonce` is attached to every injected `<style>` tag (`#fast-theme` and `#fast-tenant-branding`).",
        ].join("\n"),
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** The theme's tokens apply in light mode: primary colour, font family, and light `surface`. */
export const Light: Story = {
  parameters: { designTheme: sampleTheme },
  globals: { theme: "light" },
  play: async () => {
    await waitFor(() => expect(readToken("--fast-primary")).toBe("#0b5fff"));
    await expect(readToken("--fast-font-family")).toBe("Georgia, serif");
    await expect(readToken("--fast-surface")).toBe("#f8fafc");
    await expect(document.getElementById("fast-theme")).not.toBeNull();
  },
};

/** In dark mode, `dark` overrides apply without leaking `light` tokens while shared `tokens` remain active. */
export const Dark: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: sampleTheme },
  globals: { theme: "dark" },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    await waitFor(() => expect(readToken("--fast-surface")).toBe("#0b1220"));
    await expect(readToken("--fast-font-family")).toBe("Georgia, serif");
    await expect(readToken("--fast-primary")).toBe("#0b5fff");
  },
};

/** Unknown token names and unsafe CSS values are rejected into `theme.ignored` and never injected. */
export const IgnoredEntries: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: rejectedTheme },
  play: async () => {
    await expect(rejectedTheme.ignored).toEqual(["tokens.fg", "tokens.surfce"]);
    await expect(rejectedTheme.css).toBe("");
    await waitFor(() => expect(document.getElementById("fast-theme")).toBeNull());
    await expect(document.body).toBeVisible();
  },
};

/** `themeMode="system"` tracks the operating system's colour scheme and updates live when it changes. */
export const FollowsTheSystem: Story = {
  tags: ["!autodocs"],
  globals: { theme: "system" },
  beforeEach: () => {
    systemScheme = stubSystemScheme(true);
    return () => {
      systemScheme?.restore();
      systemScheme = undefined;
    };
  },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    systemScheme?.setDark(false);
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("light"));
    systemScheme?.setDark(true);
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
  },
};

/** When both `theme` and `branding` specify `--fast-primary`, the theme stylesheet takes precedence. */
export const ThemeBeatsBranding: Story = {
  tags: ["!autodocs"],
  parameters: {
    branding: { primary: "rebeccapurple", onPrimary: "white" },
    designTheme: createTheme({ tokens: { primary: "#0b5fff", "on-primary": "#ffffff" } }),
  },
  play: async () => {
    await waitFor(() => expect(readToken("--fast-primary")).toBe("#0b5fff"));
  },
};

/** Theme tokens still win over tenant branding in dark mode, where both stylesheets emit dark selectors. */
export const ThemeBeatsBrandingDark: Story = {
  ...ThemeBeatsBranding,
  globals: { theme: "dark" },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    await waitFor(() => expect(readToken("--fast-primary")).toBe("#0b5fff"));
  },
};

/** Passing `nonce` stamps the Content-Security-Policy nonce onto both `#fast-theme` and `#fast-tenant-branding`. */
export const Nonce: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: sampleTheme, branding: { primary: "rebeccapurple" }, nonce: "abc123" },
  play: async () => {
    await waitFor(() => {
      const themeStyle = document.getElementById("fast-theme") as HTMLStyleElement | null;
      const brandingStyle = document.getElementById("fast-tenant-branding") as HTMLStyleElement | null;
      expect(themeStyle?.nonce).toBe("abc123");
      expect(brandingStyle?.nonce).toBe("abc123");
    });
  },
};

/** Without a `nonce`, injected style tags leave `.nonce` empty for apps that do not enforce CSP nonces. */
export const NoNonce: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: sampleTheme },
  play: async () => {
    await waitFor(() => {
      const themeStyle = document.getElementById("fast-theme") as HTMLStyleElement | null;
      expect(themeStyle).not.toBeNull();
      expect(themeStyle?.nonce).toBe("");
    });
  },
};

/** `density="compact"` sets `data-density="compact"` on `<html>` to tighten control padding and spacing tokens. */
export const CompactDensity: Story = {
  globals: { density: "compact" },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["density"]).toBe("compact"));
  },
};

/** `density="spacious"` sets `data-density="spacious"` on `<html>` for touch-friendly, airy layouts. */
export const SpaciousDensity: Story = {
  globals: { density: "spacious" },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["density"]).toBe("spacious"));
  },
};

/**
 * Subtree `data-theme="dark"` and `data-theme="light"` scoping lets dark and light surfaces nest cleanly on the
 * same page without affecting sibling sections.
 */
export const SubtreeScoping: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <div data-theme="light" class="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 text-fg">
          <div class="text-caption font-semibold text-fg-secondary">Scoped data-theme="light"</div>
          <div class="flex flex-wrap items-center gap-2">
            <fast-button variant="primary" size="small">Light primary</fast-button>
            <fast-tag tone="brand">Light surface</fast-tag>
          </div>
        </div>
        <div data-theme="dark" class="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 text-fg">
          <div class="text-caption font-semibold text-fg-secondary">Scoped data-theme="dark"</div>
          <div class="flex flex-wrap items-center gap-2">
            <fast-button variant="primary" size="small">Dark primary</fast-button>
            <fast-tag tone="brand">Dark surface</fast-tag>
          </div>
        </div>
      </div>
    `,
  }),
};

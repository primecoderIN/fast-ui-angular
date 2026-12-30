import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from "@angular/core";
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Boxes,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Layers,
  Moon,
  Package,
  Paintbrush,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  XCircle,
  Zap,
} from "lucide";
import {
  FastButtonComponent,
  FastCardComponent,
  FastCodeSnippetComponent,
  FastContainerComponent,
  FastDesignSystemProviderComponent,
  FastIconComponent,
  FastIconTileComponent,
  FastLinkComponent,
  FastStatComponent,
  FastStatGroupComponent,
  FastStatusBadgeComponent,
  FastTabsComponent,
  FastTagComponent,
  type IconTileTone,
  type TextDirection,
  type ThemeMode,
} from "@primecoderin/fast-ui-angular";
import {
  BRAND_PRESETS,
  CODE_LLMS_TXT,
  CODE_MCP_CLAUDE,
  CODE_MCP_CURSOR,
  CODE_MCP_VSCODE,
  CODE_QUICK_START,
  CODE_TAILWIND,
  CODE_THEMING,
  COMPARISONS,
  COMPONENT_CATEGORIES,
  GITHUB_URL,
  MCP_NPM_URL,
  MCP_TOOLS,
  NPM_URL,
  PACKAGE_ENTRIES,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  STORYBOOK_URL,
  storyUrl,
  TOTAL_COMPONENTS,
  TOTAL_SIGNALS,
  type BrandPreset,
} from "./data";
import { SiteMiniPlaygroundComponent } from "./mini-playground.component";
import { SitePlaygroundPageComponent } from "./playground-page.component";

interface FeaturePillar {
  title: string;
  description: string;
  icon: typeof Accessibility;
  tone: IconTileTone;
  sectionId: string;
  linkText: string;
}

const FEATURES: readonly FeaturePillar[] = [
  {
    title: "Accessible by Construction",
    description:
      "Built on Angular CDK A11y & Bidi primitives with WCAG AA contrast tokens, focus-trapped overlays, keyboard bindings, and sr-only chart tables.",
    icon: Accessibility,
    tone: "brand",
    sectionId: "overlays-menus",
    linkText: "Explore overlays & a11y",
  },
  {
    title: "Runtime Multi-Tenant Branding",
    description:
      "One createTheme() call updates primary ramps, tints, focus rings, fonts, radii, and chart colours at runtime — per app or per tenant, with CSP nonce support.",
    icon: Paintbrush,
    tone: "reserved",
    sectionId: "buttons-actions",
    linkText: "Try tenant branding",
  },
  {
    title: "Zero Built-in Copy & Native RTL",
    description:
      "Components hold no hard-coded strings — every label arrives through inputs for any i18n setup, and CSS logical utilities mirror layouts automatically.",
    icon: Globe,
    tone: "info",
    sectionId: "layout-navigation",
    linkText: "Preview RTL layouts",
  },
  {
    title: "Zero CSS-in-JS & Pure SVG Charts",
    description:
      "Import one static styles.css (bundled Inter variable font included) with zero Tailwind setup, plus 6 pure SVG charts with zero heavy charting peers.",
    icon: Zap,
    tone: "warning",
    sectionId: "charts",
    linkText: "Explore SVG charts",
  },
  {
    title: "16 Granular APF Sub-Entries",
    description:
      "Zero runtime lucide or root date-fns barrels. Import ultra-lean entries (/core, /inputs, /pickers, /overlays, /data, /navigation, /ai, /directives, /qr-code, /forms, /pickers-forms, /charts, /editor, /editor-forms, /signals, /testing) with per-entry CSS.",
    icon: Boxes,
    tone: "success",
    sectionId: "reactive-forms",
    linkText: "See 30 Reactive Forms",
  },
  {
    title: "Angular 19–22 Signals & Zoneless",
    description:
      "Standalone OnPush components with input(), model(), output(), and 29 SSR-safe signal primitives under /signals — running cleanly with or without Zone.js.",
    icon: Server,
    tone: "info",
    sectionId: "signals",
    linkText: "Try 29 signal utilities",
  },
  {
    title: "Built for AI Coding Assistants",
    description:
      "Ships llms.txt, llms-full.txt, docs/components.md, and an offline MCP server (@primecoderin/fast-ui-angular-mcp) generated directly from source.",
    icon: Bot,
    tone: "brand",
    sectionId: "all",
    linkText: "Explore full playground",
  },
];

@Component({
  selector: "site-root",
  imports: [
    FastButtonComponent,
    FastCardComponent,
    FastCodeSnippetComponent,
    FastContainerComponent,
    FastDesignSystemProviderComponent,
    FastIconComponent,
    FastIconTileComponent,
    FastLinkComponent,
    FastStatComponent,
    FastStatGroupComponent,
    FastStatusBadgeComponent,
    FastTabsComponent,
    FastTagComponent,
    SiteMiniPlaygroundComponent,
    SitePlaygroundPageComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-design-system-provider [themeMode]="themeMode()" [direction]="direction()" [branding]="brand().branding">
      @if (activeView() === "playground") {
        <site-playground-page
          [themeMode]="themeMode()"
          [direction]="direction()"
          [brand]="brand()"
          [initialCategory]="playgroundSection()"
          [initialQuery]="playgroundQuery()"
          (themeModeChange)="setTheme($event)"
          (directionChange)="direction.set($event)"
          (brandChange)="brand.set($event)"
          (goHome)="openHome()"
        />
      } @else {
        <div class="min-h-screen bg-page text-fg">
          <a
            href="#main-content"
            class="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-200 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-on-primary focus:shadow-md"
          >
            Skip to main content
          </a>

          <!-- Sticky Navigation Header (matches fast-ui-react) -->
          <header class="sticky top-0 z-100 border-b border-line bg-surface/95 shadow-sm backdrop-blur-md">
            <fast-container size="default" className="flex h-16 items-center justify-between gap-4">
              <a
                href="#top"
                class="flex min-w-0 items-center gap-2.5 rounded-sm text-fg no-underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <svg aria-hidden="true" viewBox="0 0 32 32" class="size-8 shrink-0 rounded-md shadow-sm">
                  <rect width="32" height="32" rx="8" fill="#101d27" />
                  <path d="M9 9h14v4.5H13.5v3.5h8v4.5h-8V25H9V9z" fill="var(--fast-primary)" />
                  <circle cx="22.5" cy="22.5" r="2.5" fill="var(--fast-accent)" />
                </svg>
                <div class="flex min-w-0 items-center gap-2">
                  <span class="truncate text-body font-bold tracking-[-0.02em] text-fg">fast-ui-angular</span>
                  <fast-tag tone="brand" size="small" [strong]="true" className="hidden sm:inline-flex">
                    v{{ version }}
                  </fast-tag>
                </div>
              </a>

              <nav aria-label="Primary navigation" class="hidden items-center gap-1 lg:flex">
                <button
                  type="button"
                  (click)="openPlayground('all')"
                  class="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  Full Playground
                </button>
                <a
                  href="#features"
                  class="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  Features
                </a>
                <a
                  href="#quick-start"
                  class="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  Quick Start
                </a>
                <a
                  href="#components"
                  class="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  Components
                </a>
                <a
                  href="#ai"
                  class="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  AI &amp; MCP
                </a>
              </nav>

              <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <fast-button
                  variant="subtle"
                  size="small"
                  [aria-label]="
                    direction() === 'ltr'
                      ? 'RTL — switch to right-to-left layout'
                      : 'LTR — switch to left-to-right layout'
                  "
                  (clicked)="direction.set(direction() === 'ltr' ? 'rtl' : 'ltr')"
                >
                  {{ direction() === "ltr" ? "RTL" : "LTR" }}
                </fast-button>
                <fast-button
                  variant="subtle"
                  size="small"
                  [aria-label]="themeMode() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
                  [icon]="themeMode() === 'dark' ? sunIcon : moonIcon"
                  (clicked)="setTheme(themeMode() === 'dark' ? 'light' : 'dark')"
                />
                <a
                  [attr.href]="githubUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="hidden h-7.5 items-center gap-1 rounded-md px-2.5 text-caption font-semibold text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none sm:inline-flex"
                >
                  GitHub
                  <fast-icon [icon]="arrowUpRightIcon" className="size-3.5" />
                </a>
                <a
                  [attr.href]="storybookUrl"
                  class="inline-flex h-8.5 items-center gap-1.5 rounded-md bg-primary px-3 text-caption font-semibold text-on-primary no-underline shadow-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none"
                >
                  <fast-icon [icon]="bookIcon" className="size-3.5" />
                  Storybook
                </a>
              </div>
            </fast-container>
          </header>

          <main id="main-content">
            <!-- Hero Section (brand-reactive grid + glow matching fast-ui-react) -->
            <section id="top" class="site-hero-backdrop border-b border-line-subtle pt-14 pb-16 sm:pt-20 sm:pb-20">
              <fast-container size="default" className="flex flex-col items-center text-center">
                <div class="mb-6 flex flex-wrap items-center justify-center gap-2">
                  <fast-status-badge tone="info" size="small" [label]="'v' + version + ' Stable'" [dot]="true" />
                  <fast-tag tone="neutral" size="small">Angular 19–22</fast-tag>
                  <fast-tag tone="neutral" size="small">Angular CDK</fast-tag>
                  <fast-tag tone="neutral" size="small">Signals &amp; Zoneless</fast-tag>
                  <fast-tag tone="neutral" size="small">Tailwind CSS 4</fast-tag>
                  <fast-tag tone="neutral" size="small">MIT License</fast-tag>
                </div>

                <h1
                  class="m-0 max-w-4xl text-[clamp(2.25rem,5vw,3.35rem)] leading-[1.08] font-black tracking-[-0.03em] text-fg"
                >
                  Accessible Angular UI, built for <span class="text-primary-text">real applications</span>.
                </h1>

                <p class="mt-5 max-w-2xl text-body-lg text-fg-secondary">
                  <code class="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-body-sm text-fg">
                    {{ packageName }}
                  </code>
                  pairs <strong>Angular CDK</strong> &amp; <strong>Signals</strong> with
                  <strong>Tailwind CSS 4</strong> static tokens — {{ totalComponents }} standalone components,
                  {{ totalSignals }} signal primitives, Reactive Forms, pure SVG charts, TipTap editing, Light/Dark/RTL
                  support, runtime multi-tenant branding, and built-in MCP +
                  <code class="font-mono text-body-sm text-fg">llms.txt</code> docs.
                </p>

                <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    (click)="openPlayground('all')"
                    class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-body-sm font-semibold text-on-primary shadow-primary transition-[background-color,box-shadow,translate] duration-200 ease-standard hover:-translate-y-px hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none active:translate-y-0 active:bg-primary-active"
                  >
                    Open {{ totalComponents }}-Component Playground
                    <fast-icon [icon]="arrowRightIcon" className="size-4 rtl:rotate-180" />
                  </button>
                  <a
                    [attr.href]="storybookUrl"
                    class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4 text-body-sm font-semibold text-fg-body no-underline transition-colors duration-200 ease-standard hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none active:bg-primary-pale"
                  >
                    <fast-icon [icon]="bookIcon" className="size-4" />
                    Live Storybook
                  </a>
                  <a
                    [attr.href]="npmUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4 text-body-sm font-semibold text-fg-body no-underline transition-colors duration-200 ease-standard hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none active:bg-primary-pale"
                  >
                    <fast-icon [icon]="packageIcon" className="size-4" />
                    View on npm
                    <fast-icon [icon]="arrowUpRightIcon" className="size-3.5" />
                  </a>
                </div>

                <!-- Copyable install command -->
                <div class="mt-8 w-full max-w-lg text-start">
                  <fast-code-snippet
                    code="npm install @primecoderin/fast-ui-angular @angular/cdk"
                    language="bash"
                    [labels]="installCopyLabels"
                  />
                  <p class="mt-2 text-center text-caption text-fg-tertiary">
                    Needs Angular 19–22 and <code class="font-mono">&#64;angular/cdk</code>. Optional entries (<code
                      class="font-mono"
                      >/forms</code
                    >, <code class="font-mono">/editor</code>) stay tree-shaken until imported.
                  </p>
                </div>

                <!-- Key metrics strip -->
                <div class="mt-12 w-full text-start">
                  <fast-stat-group variant="strip" [columns]="4" className="shadow-card">
                    <fast-stat
                      [value]="'' + totalComponents"
                      label="Components & patterns"
                      helperText="Forms, tables, overlays, SVG charts & editor"
                    />
                    <fast-stat
                      value="16"
                      label="Granular APF entries"
                      helperText="Per-domain FESM2022 + per-entry CSS"
                    />
                    <fast-stat value="0 B" label="CSS-in-JS runtime" helperText="Static stylesheet + 161 CSS tokens" />
                    <fast-stat
                      [value]="'' + totalSignals"
                      label="Signal primitives"
                      helperText="1:1 SSR-safe parity with React /hooks"
                    />
                  </fast-stat-group>
                </div>
              </fast-container>
            </section>

            <!-- Interactive Playground Section -->
            <section
              id="playground"
              aria-labelledby="playground-heading"
              class="site-section-tint scroll-mt-16 py-16 sm:py-20"
            >
              <fast-container size="default">
                <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div class="flex max-w-2xl flex-col gap-2">
                    <span class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                      Interactive Preview
                    </span>
                    <h2 id="playground-heading" class="m-0 text-h2 text-fg">
                      Built with itself — try theming, Dark mode &amp; RTL live
                    </h2>
                    <p class="m-0 text-body-lg text-fg-secondary">
                      Every control below is rendered directly from &#64;primecoderin/fast-ui-angular. Pick a tenant
                      brand colour, switch themes, or open the dedicated playground covering all
                      {{ totalComponents }} components and {{ totalSignals }} signals.
                    </p>
                  </div>
                  <button
                    type="button"
                    (click)="openPlayground('all')"
                    class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-body-sm font-semibold text-on-primary shadow-primary transition-[background-color,box-shadow,translate] duration-200 ease-standard hover:-translate-y-px hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                  >
                    All {{ totalComponents }} Components Playground
                    <fast-icon [icon]="arrowRightIcon" className="size-4 rtl:rotate-180" />
                  </button>
                </div>

                <site-mini-playground
                  [themeMode]="themeMode()"
                  [direction]="direction()"
                  [brand]="brand()"
                  (themeModeChange)="setTheme($event)"
                  (directionChange)="direction.set($event)"
                  (brandChange)="brand.set($event)"
                />
              </fast-container>
            </section>

            <!-- Feature Pillars Section -->
            <section
              id="features"
              aria-labelledby="features-heading"
              class="scroll-mt-16 border-t border-line-subtle bg-page py-16 sm:py-20"
            >
              <fast-container size="default">
                <div class="mb-8 flex max-w-2xl flex-col gap-2">
                  <span class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    Why fast-ui-angular
                  </span>
                  <h2 id="features-heading" class="m-0 text-h2 text-fg">Designed for production business apps</h2>
                  <p class="m-0 text-body-lg text-fg-secondary">
                    Sensible defaults from Angular CDK &amp; Signals, strict token discipline in Tailwind CSS 4, and
                    zero hidden copy — 1:1 equivalent to &#64;primecoderin/fast-ui-react.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  @for (feature of features; track feature.title) {
                    <fast-card padding="medium" className="h-full justify-between shadow-card">
                      <div class="flex flex-col gap-3">
                        <fast-icon-tile [icon]="feature.icon" [tone]="feature.tone" size="medium" />
                        <h3 class="m-0 text-h4 text-fg">{{ feature.title }}</h3>
                        <p class="m-0 text-body-sm text-fg-secondary">{{ feature.description }}</p>
                      </div>
                      <div class="pt-3">
                        <button
                          type="button"
                          (click)="openPlayground(feature.sectionId)"
                          class="inline-flex items-center gap-1 text-caption font-semibold text-primary-text hover:underline"
                        >
                          {{ feature.linkText }}
                          <fast-icon [icon]="arrowRightIcon" className="size-3.5 rtl:rotate-180" />
                        </button>
                      </div>
                    </fast-card>
                  }
                </div>
              </fast-container>
            </section>

            <!-- Quick Start & Modular Entries (exact 6 / 6 side-by-side layout) -->
            <section
              id="quick-start"
              aria-labelledby="quick-start-heading"
              class="scroll-mt-16 border-t border-line-subtle bg-canvas py-16 sm:py-20"
            >
              <fast-container size="default">
                <div class="mb-8 flex max-w-2xl flex-col gap-2">
                  <span class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    Quick Start &amp; Architecture
                  </span>
                  <h2 id="quick-start-heading" class="m-0 text-h2 text-fg">
                    Three lines to start, modular entries to scale
                  </h2>
                  <p class="m-0 text-body-lg text-fg-secondary">
                    Drop in the prebuilt stylesheet if you don't use Tailwind, or wire foundation.css directly into your
                    Tailwind CSS 4 pipeline.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <!-- Left: Code snippets -->
                  <fast-card padding="large" className="min-w-0 gap-4 shadow-card lg:col-span-6">
                    <div class="flex items-center gap-2.5">
                      <fast-icon-tile [icon]="codeIcon" tone="brand" size="small" />
                      <h3 class="m-0 text-body font-semibold text-fg">Setup Examples</h3>
                    </div>

                    <fast-tabs aria-label="Setup code examples" [(value)]="activeCodeTab" [items]="codeTabs" />

                    @if (activeCodeTab() === "quick") {
                      <fast-code-snippet [code]="codeQuickStart" language="ts" [labels]="copyLabels" />
                    } @else if (activeCodeTab() === "theming") {
                      <fast-code-snippet [code]="codeTheming" language="ts" [labels]="copyLabels" />
                    } @else {
                      <fast-code-snippet [code]="codeTailwind" language="css" [labels]="copyLabels" />
                    }
                  </fast-card>

                  <!-- Right: Package entries table -->
                  <fast-card padding="large" className="min-w-0 gap-4 shadow-card lg:col-span-6">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5">
                        <fast-icon-tile [icon]="layersIcon" tone="info" size="small" />
                        <h3 class="m-0 text-body font-semibold text-fg">Package Entries &amp; Stylesheets</h3>
                      </div>
                      <fast-tag tone="neutral" size="small">APF ESM</fast-tag>
                    </div>

                    <div class="overflow-x-auto rounded-md border border-line">
                      <table class="w-full border-collapse text-start text-caption">
                        <thead>
                          <tr class="border-b border-line bg-muted text-fg-body">
                            <th scope="col" class="px-3 py-2.5 font-semibold">Import</th>
                            <th scope="col" class="px-3 py-2.5 font-semibold">Includes</th>
                            <th scope="col" class="px-3 py-2.5 font-semibold">Peers</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-line-subtle bg-surface">
                          @for (entry of entries; track entry.importPath) {
                            <tr class="transition-colors hover:bg-surface-hover">
                              <td class="px-3 py-2.5 align-top font-mono text-tiny font-semibold text-primary-text">
                                <button
                                  type="button"
                                  (click)="openPlayground(entry.sectionId)"
                                  class="text-start font-mono text-tiny font-semibold wrap-break-word text-primary-text hover:underline"
                                >
                                  {{ entry.importPath }}
                                </button>
                              </td>
                              <td class="px-3 py-2.5 align-top text-fg-body">{{ entry.content }}</td>
                              <td class="px-3 py-2.5 align-top font-mono text-tiny whitespace-nowrap text-fg-secondary">
                                {{ entry.peers }}
                              </td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    </div>
                  </fast-card>
                </div>
              </fast-container>
            </section>

            <!-- 186 Components Catalogue (matches fast-ui-react 9-card mono pill layout) -->
            <section
              id="components"
              aria-labelledby="components-heading"
              class="scroll-mt-16 border-t border-line-subtle bg-page py-16 sm:py-20"
            >
              <fast-container size="default">
                <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div class="flex max-w-2xl flex-col gap-2">
                    <span class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                      Complete Component Library
                    </span>
                    <h2 id="components-heading" class="m-0 text-h2 text-fg">
                      {{ totalComponents }} components &amp; {{ totalSignals }} signal primitives
                    </h2>
                    <p class="m-0 text-body-lg text-fg-secondary">
                      Jump straight to any component&apos;s interactive Storybook page with live props controls,
                      keyboard guides, and copyable templates — or browse the full playground.
                    </p>
                  </div>
                  <a
                    [attr.href]="storybookUrl"
                    class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4 text-body-sm font-semibold text-fg-body no-underline transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                  >
                    Browse all in Storybook
                    <fast-icon [icon]="arrowRightIcon" className="size-4 rtl:rotate-180" />
                  </a>
                </div>

                <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  @for (category of categories; track category.id) {
                    <fast-card padding="medium" className="h-full justify-between shadow-card">
                      <div class="flex flex-col gap-3">
                        <div class="flex items-start justify-between gap-2">
                          <h3 class="m-0 text-h4 text-fg">{{ category.title }}</h3>
                          <fast-tag tone="brand" size="small">{{ category.countLabel }}</fast-tag>
                        </div>
                        <p class="m-0 text-caption text-fg-secondary">{{ category.summary }}</p>
                        <div class="flex flex-wrap gap-1.5 pt-1">
                          @for (item of category.items; track item.name) {
                            <a
                              [attr.href]="storyUrl(item.docsId)"
                              class="inline-flex items-center rounded-sm border border-line bg-faint px-2 py-1 font-mono text-tiny text-fg-body no-underline transition-colors hover:border-primary hover:bg-primary-light hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                            >
                              {{ item.name }}
                            </a>
                          }
                        </div>
                      </div>

                      <div class="mt-3 flex items-center justify-between gap-2 border-t border-line-subtle pt-3">
                        <a
                          [attr.href]="storyUrl(category.guideId)"
                          class="inline-flex items-center gap-1 text-caption font-semibold text-primary-text no-underline hover:underline"
                        >
                          Read guide in Storybook
                          <fast-icon [icon]="arrowRightIcon" className="size-3.5 rtl:rotate-180" />
                        </a>
                        <button
                          type="button"
                          (click)="openPlayground(category.sectionId)"
                          class="text-caption font-medium text-fg-secondary hover:text-primary-text hover:underline"
                        >
                          Playground
                        </button>
                      </div>
                    </fast-card>
                  }
                </div>
              </fast-container>
            </section>

            <!-- AI Coding Assistants: MCP Server + llms.txt (7 / 5 split matching fast-ui-react) -->
            <section
              id="ai"
              aria-labelledby="ai-heading"
              class="scroll-mt-16 border-t border-line-subtle bg-canvas py-16 sm:py-20"
            >
              <fast-container size="default">
                <div class="mb-8 flex max-w-2xl flex-col gap-2">
                  <span class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    AI-Native Documentation
                  </span>
                  <h2 id="ai-heading" class="m-0 text-h2 text-fg">
                    Built for Claude Code, Cursor, Copilot &amp; Windsurf
                  </h2>
                  <p class="m-0 text-body-lg text-fg-secondary">
                    Keep coding assistants grounded in exact Angular selectors, inputs, signals, and tokens — with a
                    packaged <code class="font-mono text-body-sm text-fg">SKILL.md</code> and one-command MCP setup
                    generated straight from source so docs never drift.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <fast-card padding="large" className="min-w-0 gap-4 shadow-card lg:col-span-7">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5">
                        <fast-icon-tile [icon]="terminalIcon" tone="brand" size="small" />
                        <h3 class="m-0 text-body font-semibold text-fg">One-Command MCP Setup</h3>
                      </div>
                      <a
                        [attr.href]="mcpNpmUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 font-mono text-tiny font-semibold text-primary-text no-underline hover:underline"
                      >
                        &#64;primecoderin/fast-ui-angular-mcp
                        <fast-icon [icon]="arrowUpRightIcon" className="size-3" />
                      </a>
                    </div>

                    <fast-tabs aria-label="MCP client setup instructions" [(value)]="activeAiTab" [items]="aiTabs" />

                    @if (activeAiTab() === "claude") {
                      <fast-code-snippet [code]="codeMcpClaude" language="bash" [labels]="copyLabels" />
                    } @else if (activeAiTab() === "cursor") {
                      <fast-code-snippet [code]="codeMcpCursor" language="json" [labels]="copyLabels" />
                    } @else if (activeAiTab() === "vscode") {
                      <fast-code-snippet [code]="codeMcpVscode" language="json" [labels]="copyLabels" />
                    } @else {
                      <fast-code-snippet [code]="codeLlmsTxt" language="text" [labels]="copyLabels" />
                    }

                    <div class="flex flex-wrap items-center gap-4 pt-1 text-caption">
                      <fast-link href="llms.txt" underline="always">Open llms.txt</fast-link>
                      <fast-link href="llms-full.txt" underline="always">Open llms-full.txt</fast-link>
                      <fast-link href="docs/components.md" underline="always">Components reference (MD)</fast-link>
                      <button
                        type="button"
                        (click)="openPlayground('all')"
                        class="text-caption font-medium text-primary-text underline hover:text-primary-text-hover"
                      >
                        Full Playground
                      </button>
                    </div>
                  </fast-card>

                  <fast-card padding="large" className="min-w-0 gap-4 shadow-card lg:col-span-5">
                    <div class="flex items-center gap-2.5">
                      <fast-icon-tile [icon]="cpuIcon" tone="reserved" size="small" />
                      <div>
                        <h3 class="m-0 text-body font-semibold text-fg">Read-Only Offline MCP Tools</h3>
                        <p class="m-0 text-caption text-fg-secondary">Zero API keys, runs locally via npx.</p>
                      </div>
                    </div>

                    <ul class="m-0 flex list-none flex-col divide-y divide-line-subtle p-0">
                      @for (tool of mcpTools; track tool.name) {
                        <li class="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0">
                          <code class="font-mono text-caption font-semibold text-primary-text">{{ tool.name }}</code>
                          <span class="text-caption text-fg-secondary">{{ tool.desc }}</span>
                        </li>
                      }
                    </ul>
                  </fast-card>
                </div>
              </fast-container>
            </section>

            <!-- Fit, Comparison & Browser Support (matches fast-ui-react) -->
            <section aria-labelledby="compare-heading" class="border-t border-line-subtle bg-page py-16 sm:py-20">
              <fast-container size="default">
                <div class="mb-8 flex max-w-2xl flex-col gap-2">
                  <span class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    Honest Trade-Offs
                  </span>
                  <h2 id="compare-heading" class="m-0 text-h2 text-fg">Who it's for &amp; how it compares</h2>
                  <p class="m-0 text-body-lg text-fg-secondary">
                    Clear boundaries help you pick the right tool before installing.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <fast-card padding="large" className="gap-4 shadow-card">
                    <div class="flex items-center gap-2.5">
                      <fast-icon-tile [icon]="checkCircleIcon" tone="success" size="small" />
                      <h3 class="m-0 text-h4 text-fg">Great fit for</h3>
                    </div>
                    <ul class="m-0 flex list-none flex-col gap-2.5 p-0 text-body-sm text-fg-body">
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="checkCircleIcon" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                        <span>
                          <strong>Modern Angular business apps</strong> — dashboards, admin panels, and back offices
                          built with Standalone Components, Signals, and zoneless CD.
                        </span>
                      </li>
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="checkCircleIcon" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                        <span>
                          <strong>Multi-tenant &amp; white-label products</strong> — change brand colours, fonts, and
                          radii at runtime with a single <code class="font-mono text-caption">createTheme()</code> call.
                        </span>
                      </li>
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="checkCircleIcon" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                        <span>
                          <strong>Cross-framework orgs (React + Angular)</strong> — identical 161
                          <code class="font-mono text-caption">--fast-*</code> tokens and identical component semantics
                          with <code class="font-mono text-caption">&#64;primecoderin/fast-ui-react</code>.
                        </span>
                      </li>
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="checkCircleIcon" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                        <span>
                          <strong>Global &amp; RTL apps</strong> — zero hard-coded strings and logical CSS mirroring
                          powered by <code class="font-mono text-caption">&#64;angular/cdk/bidi</code>.
                        </span>
                      </li>
                    </ul>
                  </fast-card>

                  <fast-card padding="large" className="gap-4 shadow-card">
                    <div class="flex items-center gap-2.5">
                      <fast-icon-tile [icon]="shieldCheckIcon" tone="neutral" size="small" />
                      <h3 class="m-0 text-h4 text-fg">Not a fit for &amp; browser floor</h3>
                    </div>
                    <ul class="m-0 flex list-none flex-col gap-2.5 p-0 text-body-sm text-fg-body">
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="xCircleIcon" className="mt-0.5 size-4 shrink-0 text-fg-tertiary" />
                        <span>
                          <strong>Legacy NgModule Angular (&lt; v19)</strong> — built for Angular 19–22 standalone
                          components and Signal inputs/models.
                        </span>
                      </li>
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="xCircleIcon" className="mt-0.5 size-4 shrink-0 text-fg-tertiary" />
                        <span>
                          <strong>Copy-paste source ownership</strong> — ships as a versioned 16-sub-entry APF package
                          rather than scaffolding component source into your repo.
                        </span>
                      </li>
                      <li class="flex items-start gap-2">
                        <fast-icon [icon]="xCircleIcon" className="mt-0.5 size-4 shrink-0 text-fg-tertiary" />
                        <span>
                          <strong>Excel-style pivot/formula spreadsheet grids</strong> — enterprise
                          <code class="font-mono text-caption">DataTable</code> (filtering, multi-sort, pinning, CSV,
                          virtual windowing) and <code class="font-mono text-caption">TreeTable</code> are included; AG
                          Grid-style pivot/cell-formula engines are out of scope.
                        </span>
                      </li>
                    </ul>
                    <div
                      class="mt-auto rounded-md border border-line-subtle bg-faint px-3.5 py-2.5 text-caption text-fg-secondary"
                    >
                      <strong class="text-fg">Browser support:</strong> Chrome 111+, Edge, Safari 16.4+, and Firefox
                      128+ (Tailwind CSS 4 baseline). Verified with Vitest + Angular TestBed against compiled FESM2022
                      APF bundles.
                    </div>
                  </fast-card>
                </div>

                <!-- Comparison Table -->
                <fast-card padding="none" className="mt-6 overflow-hidden shadow-card">
                  <div class="overflow-x-auto">
                    <table class="w-full border-collapse text-start text-body-sm">
                      <thead>
                        <tr class="border-b border-line bg-muted text-fg-body">
                          <th scope="col" class="w-52 px-5 py-3.5 font-semibold">Compared to</th>
                          <th scope="col" class="px-5 py-3.5 font-semibold">How fast-ui-angular differs</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-line-subtle bg-surface">
                        @for (row of comparisons; track row.library) {
                          <tr class="transition-colors hover:bg-surface-hover">
                            <td class="px-5 py-3.5 align-top font-semibold whitespace-nowrap text-fg">
                              {{ row.library }}
                            </td>
                            <td class="px-5 py-3.5 align-top text-fg-secondary">{{ row.difference }}</td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                </fast-card>
              </fast-container>
            </section>

            <!-- Bottom Gradient CTA Banner (matches fast-ui-react) -->
            <section class="border-t border-line-subtle bg-canvas py-16">
              <fast-container size="default">
                <div
                  class="overflow-hidden rounded-xl bg-linear-to-br from-hero-from via-hero-via to-hero-to p-8 text-white shadow-lg sm:p-12"
                >
                  <div class="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                    <div class="max-w-2xl">
                      <div
                        class="mb-3 inline-flex items-center gap-2 rounded-pill bg-white/12 px-3 py-1 text-caption font-semibold text-white"
                      >
                        <fast-icon [icon]="sparklesIcon" className="size-3.5" />
                        Interactive Documentation
                      </div>
                      <h2 class="m-0 text-h2 text-white">Ready to explore every component in action?</h2>
                      <p class="mt-2 mb-0 text-body-lg text-white/85">
                        Inspect all {{ totalComponents }} components, {{ totalSignals }} signal primitives, and 22
                        guides in Storybook — toggle light, dark, RTL, and density right in the toolbar.
                      </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-3">
                      <a
                        [attr.href]="storybookUrl"
                        class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-body-sm font-semibold text-on-primary no-underline shadow-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                      >
                        Open Storybook
                        <fast-icon [icon]="arrowRightIcon" className="size-4 rtl:rotate-180" />
                      </a>
                      <a
                        [attr.href]="githubUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md border border-white/30 bg-white/10 px-4 text-body-sm font-semibold text-white no-underline transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                      >
                        View on GitHub
                        <fast-icon [icon]="arrowUpRightIcon" className="size-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </fast-container>
            </section>
          </main>

          <!-- Structured Footer (matches fast-ui-react) -->
          <footer class="border-t border-line bg-surface py-10">
            <fast-container
              size="default"
              className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div class="flex items-center gap-3">
                <svg aria-hidden="true" viewBox="0 0 32 32" class="size-8 shrink-0 rounded-md shadow-sm">
                  <rect width="32" height="32" rx="8" fill="#101d27" />
                  <path d="M9 9h14v4.5H13.5v3.5h8v4.5h-8V25H9V9z" fill="var(--fast-primary)" />
                  <circle cx="22.5" cy="22.5" r="2.5" fill="var(--fast-accent)" />
                </svg>
                <div>
                  <div class="text-body-sm font-bold text-fg">{{ packageName }}</div>
                  <div class="text-caption text-fg-tertiary">
                    MIT License · Bundled Inter font under SIL OFL · v{{ version }}
                  </div>
                </div>
              </div>

              <nav aria-label="Footer links" class="flex flex-wrap items-center gap-x-5 gap-y-2 text-caption">
                <fast-link [href]="storybookUrl">Storybook</fast-link>
                <fast-link [href]="storyUrl('guides-getting-started--docs')">Guides</fast-link>
                <button
                  type="button"
                  (click)="openPlayground('all')"
                  class="font-medium text-primary-text hover:underline"
                >
                  Full Playground
                </button>
                <fast-link href="llms.txt">llms.txt</fast-link>
                <fast-link [href]="npmUrl" [external]="true">npm</fast-link>
                <fast-link [href]="githubUrl" [external]="true">GitHub</fast-link>
              </nav>
            </fast-container>
          </footer>
        </div>
      }
    </fast-design-system-provider>
  `,
})
export class SiteRootComponent {
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;
  protected readonly bookIcon = BookOpen;
  protected readonly packageIcon = Package;
  protected readonly sparklesIcon = Sparkles;
  protected readonly arrowRightIcon = ArrowRight;
  protected readonly arrowUpRightIcon = ArrowUpRight;
  protected readonly codeIcon = Code2;
  protected readonly layersIcon = Layers;
  protected readonly terminalIcon = Terminal;
  protected readonly cpuIcon = Cpu;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly shieldCheckIcon = ShieldCheck;
  protected readonly xCircleIcon = XCircle;

  protected readonly packageName = PACKAGE_NAME;
  protected readonly version = PACKAGE_VERSION;
  protected readonly githubUrl = GITHUB_URL;
  protected readonly npmUrl = NPM_URL;
  protected readonly mcpNpmUrl = MCP_NPM_URL;
  protected readonly storybookUrl = STORYBOOK_URL;
  protected readonly storyUrl = storyUrl;
  protected readonly totalComponents = TOTAL_COMPONENTS;
  protected readonly totalSignals = TOTAL_SIGNALS;
  protected readonly features = FEATURES;
  protected readonly entries = PACKAGE_ENTRIES;
  protected readonly categories = COMPONENT_CATEGORIES;
  protected readonly comparisons = COMPARISONS;
  protected readonly mcpTools = MCP_TOOLS;

  protected readonly copyLabels = { copy: "Copy code", copied: "Copied" };
  protected readonly installCopyLabels = { copy: "Copy install command", copied: "Copied" };
  protected readonly codeQuickStart = CODE_QUICK_START;
  protected readonly codeTheming = CODE_THEMING;
  protected readonly codeTailwind = CODE_TAILWIND;
  protected readonly codeMcpClaude = CODE_MCP_CLAUDE;
  protected readonly codeMcpCursor = CODE_MCP_CURSOR;
  protected readonly codeMcpVscode = CODE_MCP_VSCODE;
  protected readonly codeLlmsTxt = CODE_LLMS_TXT;

  protected readonly codeTabs = [
    { id: "quick", label: "Quick Start" },
    { id: "theming", label: "Runtime Theme" },
    { id: "tailwind", label: "Angular + Tailwind 4" },
  ];
  protected readonly aiTabs = [
    { id: "claude", label: "Claude Code" },
    { id: "cursor", label: "Cursor / Windsurf" },
    { id: "vscode", label: "VS Code" },
    { id: "llms", label: "llms.txt" },
  ];

  private readonly destroyRef = inject(DestroyRef);

  protected readonly themeMode = signal<ThemeMode>(
    typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light",
  );
  protected readonly direction = signal<TextDirection>("ltr");
  protected readonly brand = signal<BrandPreset>(BRAND_PRESETS[0]!);
  protected readonly activeView = signal<"home" | "playground">("home");
  protected readonly playgroundSection = signal<string>("all");
  protected readonly playgroundQuery = signal<string>("");
  protected readonly activeCodeTab = signal("quick");
  protected readonly activeAiTab = signal("claude");

  constructor() {
    this.syncFromHash();
    if (typeof window !== "undefined") {
      const onRouteChange = () => this.syncFromHash();
      window.addEventListener("hashchange", onRouteChange);
      window.addEventListener("popstate", onRouteChange);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener("hashchange", onRouteChange);
        window.removeEventListener("popstate", onRouteChange);
      });
    }
  }

  private syncFromHash(): void {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (hash.startsWith("#playground") || window.location.pathname.includes("/playground")) {
      if (hash !== "#playground-main") {
        const sec = hash.split("/")[1] || "all";
        this.playgroundSection.set(sec);
        this.activeView.set("playground");
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    } else if (this.activeView() === "playground" && hash.startsWith("#pg-")) {
      // Keep Playground active when jumping to in-page section anchors.
      return;
    } else {
      this.activeView.set("home");
    }
  }

  protected setTheme(next: ThemeMode): void {
    this.themeMode.set(next);
    try {
      window.localStorage.setItem("fast-ui-angular-site-theme", next);
    } catch {
      // Ignore storage errors.
    }
  }

  protected openPlayground(sectionId: string, query = ""): void {
    this.playgroundSection.set(sectionId);
    this.playgroundQuery.set(query);
    this.activeView.set("playground");
    if (typeof window !== "undefined") {
      const nextHash = `#playground/${sectionId}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, "", nextHash);
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  protected openHome(): void {
    this.activeView.set("home");
    this.playgroundQuery.set("");
    if (typeof window !== "undefined") {
      if (window.location.hash && window.location.hash !== "#top") {
        window.history.pushState(null, "", "#top");
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
}

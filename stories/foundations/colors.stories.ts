import type { Meta, StoryObj } from "@analogjs/storybook-angular";

interface Swatch {
  /** The Tailwind colour name, used with any colour prefix: `bg-`, `text-`, `border-`, `ring-`. */
  name: string;
  /** The CSS variable that holds the value. */
  variable: string;
}

interface SwatchGroup {
  title: string;
  description: string;
  swatches: readonly Swatch[];
}

const tone = (name: string): Swatch[] =>
  ["solid", "tint", "wash", "border", "text"].map((role) => ({
    name: `${name}-${role}`,
    variable: `--fast-tone-${name}-${role}`,
  }));

const GROUPS: readonly SwatchGroup[] = [
  {
    title: "Primary",
    description: "Fills and rings: the main action, selected and active states.",
    swatches: [
      { name: "primary", variable: "--fast-primary" },
      { name: "primary-hover", variable: "--fast-primary-hover" },
      { name: "primary-active", variable: "--fast-primary-active" },
      { name: "primary-light", variable: "--fast-primary-light" },
      { name: "primary-pale", variable: "--fast-primary-pale" },
    ],
  },
  {
    title: "Primary as text",
    description:
      "Teal text and links hold 4.5:1 as primary-text; primary-large is for large figures only. Text on the teal fill is on-primary, never white.",
    swatches: [
      { name: "primary-text", variable: "--fast-primary-text" },
      { name: "primary-text-hover", variable: "--fast-primary-text-hover" },
      { name: "primary-text-pressed", variable: "--fast-primary-text-pressed" },
      { name: "primary-large", variable: "--fast-primary-large" },
      { name: "on-primary", variable: "--fast-on-primary" },
    ],
  },
  {
    title: "Accent",
    description: "The yellow of pending states and highlights.",
    swatches: [
      { name: "accent", variable: "--fast-accent" },
      { name: "accent-light", variable: "--fast-accent-light" },
      { name: "accent-strong", variable: "--fast-accent-strong" },
      { name: "on-accent", variable: "--fast-on-accent" },
    ],
  },
  {
    title: "Text",
    description:
      "fg for headings and values, fg-body for table cells, fg-secondary for descriptions, fg-tertiary for captions and placeholders.",
    swatches: [
      { name: "fg", variable: "--fast-fg" },
      { name: "fg-body", variable: "--fast-fg-body" },
      { name: "fg-secondary", variable: "--fast-fg-secondary" },
      { name: "fg-tertiary", variable: "--fast-fg-tertiary" },
      { name: "fg-disabled", variable: "--fast-fg-disabled" },
      { name: "fg-inverted", variable: "--fast-fg-inverted" },
    ],
  },
  {
    title: "Surfaces",
    description:
      "surface for cards, canvas for the page area behind them, subtle for read-only fields, muted for table headers, faint for dialog footers.",
    swatches: [
      { name: "page", variable: "--fast-bg" },
      { name: "surface", variable: "--fast-surface" },
      { name: "surface-hover", variable: "--fast-surface-hover" },
      { name: "canvas", variable: "--fast-canvas" },
      { name: "subtle", variable: "--fast-bg-subtle" },
      { name: "muted", variable: "--fast-bg-muted" },
      { name: "faint", variable: "--fast-bg-faint" },
      { name: "pressed", variable: "--fast-pressed" },
      { name: "selected", variable: "--fast-selected" },
    ],
  },
  {
    title: "Lines, focus and overlays",
    description:
      "line for cards, inputs and tables; line-strong for dialogs; line-subtle between rows; focus for the keyboard ring; overlay behind a dialog, scrim behind a drawer.",
    swatches: [
      { name: "line", variable: "--fast-line" },
      { name: "line-strong", variable: "--fast-line-strong" },
      { name: "line-subtle", variable: "--fast-line-subtle" },
      { name: "focus", variable: "--fast-focus" },
      { name: "overlay", variable: "--fast-overlay" },
      { name: "scrim", variable: "--fast-scrim" },
    ],
  },
  {
    title: "Destructive",
    description: "The fill of a delete action; white text on it holds 4.8:1.",
    swatches: [
      { name: "destructive", variable: "--fast-destructive" },
      { name: "destructive-hover", variable: "--fast-destructive-hover" },
      { name: "destructive-active", variable: "--fast-destructive-active" },
      { name: "destructive-disabled", variable: "--fast-destructive-disabled" },
    ],
  },
  { title: "Success", description: "Active, completed.", swatches: tone("success") },
  { title: "Warning", description: "Needs attention.", swatches: tone("warning") },
  { title: "Error", description: "Failed.", swatches: tone("error") },
  {
    title: "Info",
    description: "In progress, updates; info-soft is the disc behind the info state icon.",
    swatches: [...tone("info"), { name: "info-soft", variable: "--fast-tone-info-soft" }],
  },
  { title: "Neutral", description: "Inactive.", swatches: tone("neutral") },
  { title: "Pending", description: "Waiting.", swatches: tone("pending") },
  { title: "Reserved", description: "On hold.", swatches: tone("reserved") },
  {
    title: "Decorative",
    description: "A second accent for icon tiles, and a dark gradient for a header band.",
    swatches: [
      { name: "sky", variable: "--fast-sky" },
      { name: "sky-tint", variable: "--fast-sky-tint" },
      { name: "sky-text", variable: "--fast-sky-text" },
      { name: "hero-from", variable: "--fast-hero-from" },
      { name: "hero-via", variable: "--fast-hero-via" },
      { name: "hero-to", variable: "--fast-hero-to" },
    ],
  },
];

const meta: Meta = {
  title: "Foundations/Colors",
  parameters: {
    docs: {
      description: {
        component: [
          "Every colour is a token: a CSS custom property (`--fast-*`), used through the Tailwind utility of the same",
          "name with any colour prefix (`bg-primary`, `text-fg-secondary`, `border-line`). The variables switch with the",
          "theme: use the toolbar's **Theme** to inspect light and dark values live. Components never use raw colour values.",
          "\n\nThe seven tones each have five roles: **solid** for icons, dots, and chart marks; **tint** behind a",
          "badge; **wash** behind an alert; **border** around an alert or notification; **text** for copy on any of them.",
          "Pure SVG charts in `@primecoderin/fast-ui-angular/charts` read these same CSS tokens through `DEFAULT_CHART_COLORS`.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Every semantic colour token grouped by role; switches live between light and dark themes. */
export const Palette: Story = {
  render: () => ({
    props: { groups: GROUPS },
    template: `
      <div class="flex flex-col gap-8">
        @for (group of groups; track group.title) {
          <section class="flex flex-col gap-3">
            <div>
              <h3 class="text-body font-semibold text-fg">{{ group.title }}</h3>
              <p class="text-caption font-normal text-fg-secondary">{{ group.description }}</p>
            </div>
            <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-6">
              @for (swatch of group.swatches; track swatch.name) {
                <li class="overflow-hidden rounded-lg border border-line bg-surface">
                  <div class="h-14 border-b border-line" [style.background]="'var(' + swatch.variable + ')'"></div>
                  <div class="flex flex-col gap-0.5 p-2.5">
                    <code class="text-caption font-semibold text-fg">{{ swatch.name }}</code>
                    <code class="text-tiny break-all text-fg-tertiary">{{ swatch.variable }}</code>
                  </div>
                </li>
              }
            </ul>
          </section>
        }
      </div>
    `,
  }),
};

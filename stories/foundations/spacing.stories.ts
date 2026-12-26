import type { Meta, StoryObj } from "@analogjs/storybook-angular";

// Every utility class is written verbatim so Tailwind CSS 4 emits each spacing, radius, and shadow sample.
const SPACING = [
  { name: "1", px: 4, bar: "w-1" },
  { name: "2", px: 8, bar: "w-2" },
  { name: "3", px: 12, bar: "w-3" },
  { name: "4", px: 16, bar: "w-4" },
  { name: "6", px: 24, bar: "w-6" },
  { name: "8", px: 32, bar: "w-8" },
  { name: "10", px: 40, bar: "w-10" },
  { name: "12", px: 48, bar: "w-12" },
  { name: "16", px: 64, bar: "w-16" },
];

const RADIUS = [
  {
    name: "rounded-check",
    note: "4px · checkboxes",
    cls: "size-16 rounded-check border border-line-strong bg-primary-light",
  },
  { name: "rounded-sm", note: "6px · tooltips", cls: "size-16 rounded-sm border border-line-strong bg-primary-light" },
  {
    name: "rounded-md",
    note: "8px · buttons, inputs",
    cls: "size-16 rounded-md border border-line-strong bg-primary-light",
  },
  {
    name: "rounded-tile",
    note: "10px · menus, tiles",
    cls: "size-16 rounded-tile border border-line-strong bg-primary-light",
  },
  { name: "rounded-lg", note: "12px · cards", cls: "size-16 rounded-lg border border-line-strong bg-primary-light" },
  {
    name: "rounded-xl",
    note: "16px · dialogs, panels",
    cls: "size-16 rounded-xl border border-line-strong bg-primary-light",
  },
  {
    name: "rounded-pill",
    note: "badges, tags",
    cls: "h-8 w-20 rounded-pill border border-line-strong bg-primary-light",
  },
];

const SHADOWS = [
  { name: "shadow-sm", note: "a raised segment", cls: "h-16 w-full rounded-lg bg-surface shadow-sm" },
  { name: "shadow-card", note: "a card on the page", cls: "h-16 w-full rounded-lg bg-surface shadow-card" },
  { name: "shadow-md", note: "menus, selects, popovers", cls: "h-16 w-full rounded-lg bg-surface shadow-md" },
  { name: "shadow-lg", note: "notifications, drawers", cls: "h-16 w-full rounded-lg bg-surface shadow-lg" },
  { name: "shadow-modal", note: "dialogs", cls: "h-16 w-full rounded-lg bg-surface shadow-modal" },
  { name: "shadow-up", note: "a bar pinned to the bottom", cls: "h-16 w-full rounded-lg bg-surface shadow-up" },
  { name: "shadow-primary", note: "the primary button", cls: "h-16 w-full rounded-md bg-primary shadow-primary" },
  { name: "shadow-tile", note: "a floating icon tile", cls: "h-16 w-full rounded-tile bg-surface shadow-tile" },
  { name: "shadow-nav", note: "an active navigation icon", cls: "h-16 w-full rounded-tile bg-surface shadow-nav" },
  { name: "shadow-action", note: "an action card on hover", cls: "h-16 w-full rounded-lg bg-primary shadow-action" },
];

const meta: Meta = {
  title: "Foundations/Spacing, radius and shadows",
  parameters: {
    docs: {
      description: {
        component: [
          "Spacing uses Tailwind's 4px scale: `p-2` is 8px, `gap-4` 16px, `p-6` 24px. Always use logical forms",
          "(`ps-*`, `pe-*`, `ms-*`, `me-*`) for anything at the start or end so layouts mirror cleanly in right to left.",
          "\n\nCards rest on a border with almost no shadow; elevation grows with how far a surface floats above the",
          "page. Primary glows mix dynamically from `--fast-primary`, so tenant branding carries through automatically.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Visual reference of the 4px spacing scale, border-radius tokens, and elevation shadows. */
export const Scales: Story = {
  render: () => ({
    props: { spacing: SPACING, radius: RADIUS, shadows: SHADOWS },
    template: `
      <div class="flex flex-col gap-8 text-fg">
        <section>
          <h3 class="mb-3 text-body font-semibold text-fg">Spacing</h3>
          <ul class="m-0 flex list-none flex-col gap-2 rounded-lg border border-line bg-surface p-5">
            @for (item of spacing; track item.name) {
              <li class="grid grid-cols-[48px_56px_1fr] items-center gap-3">
                <code class="text-caption">{{ item.name }}</code>
                <span class="text-caption font-normal text-fg-secondary">{{ item.px }}px</span>
                <span [class]="'h-3 rounded-sm bg-primary ' + item.bar"></span>
              </li>
            }
          </ul>
        </section>
        <section>
          <h3 class="mb-3 text-body font-semibold text-fg">Radius</h3>
          <ul class="m-0 flex list-none flex-wrap gap-6 rounded-lg border border-line bg-surface p-6">
            @for (item of radius; track item.name) {
              <li class="flex w-28 flex-col items-center gap-2">
                <div [class]="item.cls"></div>
                <code class="text-caption">{{ item.name }}</code>
                <span class="text-center text-caption font-normal text-fg-secondary">{{ item.note }}</span>
              </li>
            }
          </ul>
        </section>
        <section>
          <h3 class="mb-3 text-body font-semibold text-fg">Shadows</h3>
          <ul class="m-0 grid list-none grid-cols-2 gap-8 rounded-lg bg-canvas p-8 sm:grid-cols-5">
            @for (item of shadows; track item.name) {
              <li class="flex flex-col items-center gap-3">
                <div [class]="item.cls"></div>
                <code class="text-caption">{{ item.name }}</code>
                <span class="text-center text-caption font-normal text-fg-secondary">{{ item.note }}</span>
              </li>
            }
          </ul>
        </section>
      </div>
    `,
  }),
};

import type { Meta, StoryObj } from "@analogjs/storybook-angular";

interface TypeStyle {
  className: string;
  spec: string;
  use: string;
  text: string;
}

// Each class name appears verbatim in the source so Tailwind CSS 4 emits every typography utility.
const STYLES: readonly TypeStyle[] = [
  { className: "text-title", spec: "28 / 700 / 1.2", use: "Page title", text: "Page title" },
  { className: "text-dialog-title", spec: "23 / 700 / 1.5", use: "Dialog title", text: "Dialog title" },
  { className: "text-section", spec: "18 / 700 / 1.5", use: "Section title", text: "Section title" },
  { className: "text-display", spec: "48 / 900 / 110%", use: "Display figure", text: "128" },
  { className: "text-h1", spec: "36 / 700 / 120%", use: "Heading 1", text: "Heading" },
  { className: "text-h2", spec: "28 / 700 / 130%", use: "Heading 2", text: "Heading" },
  { className: "text-h3", spec: "22 / 700 / 130%", use: "Heading 3", text: "Heading" },
  { className: "text-h4", spec: "18 / 600 / 150%", use: "Heading 4", text: "Heading" },
  { className: "text-body-lg", spec: "16 / – / 150%", use: "Large body, large menus", text: "The quick brown fox" },
  { className: "text-body", spec: "14 / – / 150%", use: "Body", text: "The quick brown fox" },
  {
    className: "text-body-sm",
    spec: "13 / – / 150%",
    use: "Controls, table cells, buttons",
    text: "The quick brown fox",
  },
  {
    className: "text-caption",
    spec: "12 / 500 / 150%",
    use: "Captions, messages, badges",
    text: "The quick brown fox",
  },
  { className: "text-tiny", spec: "11 / – / 150%", use: "Table headers, pagination", text: "The quick brown fox" },
  { className: "text-micro", spec: "10 / – / 150%", use: "The smallest avatar", text: "The quick brown fox" },
  { className: "text-button", spec: "14 / 600 / 100%", use: "Button text", text: "Save changes" },
  { className: "text-label", spec: "12 / 600 / 140%", use: "Labels", text: "Field label" },
];

const meta: Meta = {
  title: "Foundations/Typography",
  parameters: {
    docs: {
      description: {
        component: [
          "The font is self-hosted **Inter** (100–900 variable WOFF2); in right to left it falls back to **Arial** —",
          "switch the toolbar's **Direction** to preview it. Both come from `--fast-font-family`.",
          "\n\nEach size utility sets font size, line height, and (for headings, buttons, labels, and captions) weight.",
          "Body sizes carry no weight: add `font-normal`, `font-medium`, or `font-semibold`. Use `<fast-typography>`",
          "with `[variant]` for the type scale, and apply `text-title`, `text-dialog-title`, or `text-section` directly.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Full type scale from display figures and page titles down to captions, labels, and micro text. */
export const Scale: Story = {
  render: () => ({
    props: { styles: STYLES },
    template: `
      <div class="overflow-x-auto rounded-lg border border-line bg-surface text-fg">
        <table class="w-full border-collapse text-start">
          <thead class="bg-muted">
            <tr>
              <th class="px-4 py-2.5 text-start text-tiny font-semibold text-fg-secondary">Class</th>
              <th class="px-4 py-2.5 text-start text-tiny font-semibold text-fg-secondary">Size / weight / line</th>
              <th class="px-4 py-2.5 text-start text-tiny font-semibold text-fg-secondary">Use</th>
              <th class="px-4 py-2.5 text-start text-tiny font-semibold text-fg-secondary">Sample</th>
            </tr>
          </thead>
          <tbody>
            @for (style of styles; track style.className) {
              <tr class="border-t border-line-subtle">
                <td class="px-4 py-3"><code class="text-caption">{{ style.className }}</code></td>
                <td class="px-4 py-3 text-caption font-normal text-fg-secondary">{{ style.spec }}</td>
                <td class="px-4 py-3 text-caption font-normal text-fg-secondary">{{ style.use }}</td>
                <td class="px-4 py-3"><span [class]="style.className">{{ style.text }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    `,
  }),
};

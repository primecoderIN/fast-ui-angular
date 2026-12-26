import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTypographyComponent, type TextStyleName, type TypographyTone } from "@primecoderin/fast-ui-angular";

const SCALE: readonly { variant: TextStyleName; size: string }[] = [
  { variant: "display", size: "48 / 900" },
  { variant: "h1", size: "36 / 700" },
  { variant: "h2", size: "28 / 700" },
  { variant: "h3", size: "22 / 700" },
  { variant: "h4", size: "18 / 600" },
  { variant: "body-lg", size: "16 / 400" },
  { variant: "body", size: "14 / 400" },
  { variant: "body-sm", size: "13 / 400" },
  { variant: "caption", size: "12 / 500" },
  { variant: "button", size: "14 / 600" },
  { variant: "label", size: "12 / 600" },
  { variant: "tiny", size: "11 / 500" },
];

const TONES: readonly TypographyTone[] = [
  "default",
  "body",
  "secondary",
  "tertiary",
  "brand",
  "success",
  "error",
  "disabled",
];

const meta: Meta<FastTypographyComponent> = {
  title: "Components/Typography",
  component: FastTypographyComponent,
  decorators: [moduleMetadata({ imports: [FastTypographyComponent] })],
  args: {
    variant: "body",
    tone: "default",
    tag: "p",
    truncate: false,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "display",
        "h1",
        "h2",
        "h3",
        "h4",
        "body-lg",
        "body",
        "body-sm",
        "caption",
        "button",
        "label",
        "tiny",
        "micro",
        "title",
        "section",
        "figure",
      ],
    },
    tone: {
      control: "select",
      options: ["default", "body", "secondary", "tertiary", "primary", "brand", "disabled", "error", "success"],
    },
    tag: { control: "select", options: ["p", "span", "div", "label", "h1", "h2", "h3", "h4"] },
    truncate: { control: "boolean" },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <fast-typography [variant]="variant" [tone]="tone" [as]="tag" [truncate]="truncate">
        The quick brown fox jumps over the lazy dog
      </fast-typography>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTypographyComponent>;

/** Type scale primitive mapping foundation roles (`variant`), semantic colours (`tone`), and HTML tags (`as`). */
export const Playground: Story = {};

/** Every core role in the design system's type scale alongside its pixel size and weight. */
export const Scale: Story = {
  render: () => ({
    props: { scale: SCALE },
    template: `
      <div class="flex flex-col gap-4">
        @for (row of scale; track row.variant) {
          <div class="grid grid-cols-[140px_1fr] items-baseline gap-4">
            <fast-typography variant="caption" tone="secondary">
              {{ row.variant }} · {{ row.size }}
            </fast-typography>
            <fast-typography [variant]="row.variant" as="div">Section heading</fast-typography>
          </div>
        }
      </div>
    `,
  }),
};

/** `tone` selects semantic foreground tokens; `brand` uses the contrast-verified primary text token (4.5:1+). */
export const Tones: Story = {
  // The disabled tone is for inactive controls (exempt from WCAG contrast minimums); skip it here so the swatch passes axe.
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", selector: "*:not(.text-fg-disabled)" }] } },
  },
  render: () => ({
    props: { tones: TONES },
    template: `
      <div class="flex flex-col gap-2">
        @for (tone of tones; track tone) {
          <fast-typography [tone]="tone">{{ tone }}: 128 items in stock</fast-typography>
        }
      </div>
    `,
  }),
};

/** `truncate` clamps text to a single line with an ellipsis when constrained by a container width. */
export const Truncate: Story = {
  render: () => ({
    template: `
      <fast-typography [truncate]="true" as="div" className="max-w-60">
        A long line of text that does not fit in the space it is given
      </fast-typography>
    `,
  }),
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastStackComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastStackComponent> = {
  title: "Components/Stack",
  component: FastStackComponent,
  decorators: [moduleMetadata({ imports: [FastStackComponent] })],
  args: {
    direction: "vertical",
    gap: 4,
    align: undefined,
    justify: "start",
    wrap: false,
    tag: "div",
  },
  argTypes: {
    direction: { control: "select", options: ["vertical", "horizontal", "column", "row"] },
    gap: { control: "select", options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12] },
    align: { control: "select", options: ["start", "center", "end", "stretch", "baseline"] },
    justify: { control: "select", options: ["start", "center", "end", "between"] },
    wrap: { control: "boolean" },
    tag: { control: "select", options: ["div", "section", "nav", "ul", "ol", "header", "footer", "main"] },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <fast-stack
        [direction]="direction"
        [gap]="gap"
        [align]="align"
        [justify]="justify"
        [wrap]="wrap"
        [as]="tag"
      >
        <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">One</div>
        <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Two</div>
        <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Three</div>
      </fast-stack>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastStackComponent>;

/** A vertical column with a 16px (`gap: 4`) gap: the default. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const stack = canvasElement.querySelector<HTMLElement>("fast-stack > *");
    await expect(stack).not.toBeNull();
    await expect(getComputedStyle(stack!).flexDirection).toBe("column");
    await expect(getComputedStyle(stack!).rowGap).toBe("16px");
  },
};

/** `direction="row"` (or `"horizontal"`) lays children out inline; in right-to-left it flows from the right. */
export const Row: Story = {
  args: { direction: "row", gap: 3 },
  play: async ({ canvasElement }) => {
    const stack = canvasElement.querySelector<HTMLElement>("fast-stack > *");
    await expect(stack).not.toBeNull();
    await expect(getComputedStyle(stack!).flexDirection).toBe("row");
    await expect(getComputedStyle(stack!).columnGap).toBe("12px");
  },
};

/** `justify="between"` pushes the first and last items apart across the full width of a bar or header. */
export const SpaceBetween: Story = {
  args: { direction: "row", justify: "between" },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="w-full max-w-120">
        <fast-stack [direction]="direction" [gap]="gap" [justify]="justify">
          <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">One</div>
          <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Two</div>
          <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Three</div>
        </fast-stack>
      </div>
    `,
  }),
};

/** A row with `wrap: true` wraps onto subsequent lines when it runs out of inline room. */
export const Wrapping: Story = {
  args: { direction: "row", wrap: true, gap: 2 },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="w-60">
        <fast-stack [direction]="direction" [wrap]="wrap" [gap]="gap">
          <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">One</div>
          <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Two</div>
          <div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Three</div>
        </fast-stack>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const stack = canvasElement.querySelector<HTMLElement>("fast-stack > *");
    await expect(stack).not.toBeNull();
    await expect(getComputedStyle(stack!).flexWrap).toBe("wrap");
  },
};

/** `as="ul"` renders a semantic unordered list without default bullets or padding for `<li>` children. */
export const AsList: Story = {
  render: () => ({
    template: `
      <fast-stack as="ul" [gap]="2">
        <li><div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">First</div></li>
        <li><div class="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">Second</div></li>
      </fast-stack>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  },
};

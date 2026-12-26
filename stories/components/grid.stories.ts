import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect } from "storybook/test";
import { FastGridComponent } from "@primecoderin/fast-ui-angular";

const CELLS = ["One", "Two", "Three", "Four", "Five", "Six"] as const;

const meta: Meta<FastGridComponent> = {
  title: "Components/Grid",
  component: FastGridComponent,
  decorators: [moduleMetadata({ imports: [FastGridComponent] })],
  args: { columns: 3, gap: 4, minColumnWidth: undefined },
  argTypes: {
    columns: { control: "select", options: [1, 2, 3, 4, 5, 6, 12, "auto"] },
    gap: { control: "select", options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12] },
  },
  render: (args) => ({
    props: { ...args, cells: CELLS },
    template: `
      <fast-grid [columns]="columns" [gap]="gap" [minColumnWidth]="minColumnWidth">
        @for (label of cells; track label) {
          <div class="rounded-md bg-primary-light px-4 py-6 text-center text-body-sm text-primary-text">
            {{ label }}
          </div>
        }
      </fast-grid>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastGridComponent>;

/** Three equal columns on large viewports (collapsing cleanly to 2 on `sm` and 1 on phones) with a 16px gap. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector<HTMLElement>("fast-grid > div");
    await expect(grid).not.toBeNull();
    const styles = getComputedStyle(grid!);
    await expect(styles.display).toBe("grid");
    const expectedCols = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;
    await expect(styles.gridTemplateColumns.split(" ")).toHaveLength(expectedCols);
  },
};

/** `minColumnWidth` fits as many columns as there is room for: no breakpoints, so cards wrap on a phone by themselves. */
export const Responsive: Story = {
  args: { minColumnWidth: "10rem", gap: 4 },
  render: (args) => ({
    props: { ...args, cells: CELLS },
    template: `
      <div class="w-130" data-testid="responsive-wrap">
        <fast-grid [minColumnWidth]="minColumnWidth" [gap]="gap">
          @for (label of cells; track label) {
            <div class="rounded-md bg-primary-light px-4 py-6 text-center text-body-sm text-primary-text">
              {{ label }}
            </div>
          }
        </fast-grid>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector<HTMLElement>('[data-testid="responsive-wrap"] fast-grid > div');
    await expect(grid).not.toBeNull();
    // 520px of room: three 160px columns and two 16px gaps need 512px.
    await expect(getComputedStyle(grid!).gridTemplateColumns.split(" ")).toHaveLength(3);
  },
};

/** Two columns with a wider 24px (`gap="6"`) gutter. */
export const TwoColumns: Story = {
  args: { columns: 2, gap: 6 },
};

/** `columns="auto"` applies a default `240px` minimum column width with `auto-fit`. */
export const AutoFit: Story = {
  args: { columns: "auto", gap: 4 },
};

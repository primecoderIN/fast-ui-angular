import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastVirtualListComponent } from "@primecoderin/fast-ui-angular";

const ROWS = Array.from({ length: 10000 }, (_, i) => `Audit log entry #${i + 1} — status OK`);

const meta: Meta<FastVirtualListComponent<string>> = {
  title: "Patterns/VirtualList",
  component: FastVirtualListComponent,
  decorators: [moduleMetadata({ imports: [FastVirtualListComponent] })],
  args: {
    items: ROWS,
    itemHeight: 44,
    height: 320,
    overscan: 5,
    ariaLabel: "Audit log list",
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-xl">
        <fast-virtual-list
          [items]="items"
          [itemHeight]="itemHeight"
          [height]="height"
          [overscan]="overscan"
          [aria-label]="ariaLabel"
        >
          <ng-template let-row let-i="index">
            <div class="flex w-full items-center justify-between gap-2">
              <span class="truncate font-medium text-fg">{{ row }}</span>
              <span class="font-mono text-micro text-fg-tertiary tabular-nums">#{{ i + 1 }}</span>
            </div>
          </ng-template>
        </fast-virtual-list>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastVirtualListComponent<string>>;

/** Renders only the visible window out of 10,000 items for smooth 60fps scrolling. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rendered = canvas.getAllByRole("listitem");
    await expect(rendered.length).toBeLessThan(40);
    await expect(rendered[0]).toHaveTextContent("Audit log entry #1");
  },
};

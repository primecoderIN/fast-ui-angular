import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastScrollAreaComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastScrollAreaComponent> = {
  title: "Components/ScrollArea",
  component: FastScrollAreaComponent,
  decorators: [moduleMetadata({ imports: [FastScrollAreaComponent] })],
  args: { maxHeight: "8rem" },
  render: (args) => ({
    props: args,
    template: `
      <fast-scroll-area [maxHeight]="maxHeight" className="max-w-md rounded-md border border-line bg-surface p-3 text-body-sm text-fg-secondary">
        <div class="flex flex-col gap-2">
          <div>Scrollable item 1 — tokenized scrollbar</div>
          <div>Scrollable item 2 — works in dark &amp; RTL</div>
          <div>Scrollable item 3 — logical overflow handling</div>
          <div>Scrollable item 4 — zero third-party dependency</div>
          <div>Scrollable item 5 — keyboard focusable</div>
          <div>Scrollable item 6 — smooth scrolling</div>
          <div>Scrollable item 7 — consistent cross-browser styling</div>
        </div>
      </fast-scroll-area>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastScrollAreaComponent>;

export const Playground: Story = {};

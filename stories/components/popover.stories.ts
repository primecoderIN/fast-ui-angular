import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastPopoverComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastPopoverComponent> = {
  title: "Components/Popover",
  component: FastPopoverComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastPopoverComponent] })],
  args: { title: "Quick settings", open: false },
  render: (args) => ({
    props: args,
    template: `
      <fast-popover [(open)]="open" [title]="title">
        <fast-button slot="trigger" variant="secondary">Open popover</fast-button>
        <p class="m-0 max-w-xs text-caption text-fg-secondary">
          Anchored panel with click-outside and Escape dismissal.
        </p>
      </fast-popover>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastPopoverComponent>;

export const Playground: Story = {};

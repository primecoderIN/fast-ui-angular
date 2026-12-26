import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastHoverPopoverComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastHoverPopoverComponent> = {
  title: "Components/HoverPopover",
  component: FastHoverPopoverComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastHoverPopoverComponent] })],
  render: () => ({
    template: `
      <fast-hover-popover>
        <fast-button slot="trigger" variant="outline" size="small">Hover for details</fast-button>
        <div class="max-w-xs text-caption text-fg-secondary">
          Opens smoothly on pointer hover or keyboard focus without requiring a click.
        </div>
      </fast-hover-popover>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastHoverPopoverComponent>;

export const Playground: Story = {};

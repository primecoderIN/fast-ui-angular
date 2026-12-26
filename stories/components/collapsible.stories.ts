import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCollapsibleComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCollapsibleComponent> = {
  title: "Components/Collapsible",
  component: FastCollapsibleComponent,
  decorators: [moduleMetadata({ imports: [FastCollapsibleComponent] })],
  args: { triggerLabel: "Show advanced compiler options", open: false },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-md">
        <fast-collapsible [triggerLabel]="triggerLabel" [open]="open">
          <p class="m-0 text-body-sm text-fg-secondary">
            Strict templates, Ivy partial mode, and zoneless change detection are enabled by default.
          </p>
        </fast-collapsible>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCollapsibleComponent>;

export const Playground: Story = {};
export const InitiallyOpen: Story = { args: { open: true } };

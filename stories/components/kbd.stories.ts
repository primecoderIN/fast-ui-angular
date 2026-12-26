import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastKbdComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastKbdComponent> = {
  title: "Components/Kbd",
  component: FastKbdComponent,
  decorators: [moduleMetadata({ imports: [FastKbdComponent] })],
  args: { keys: ["Ctrl", "Shift", "P"] },
  render: (args) => ({
    props: args,
    template: `<fast-kbd [keys]="keys" />`,
  }),
};

export default meta;
type Story = StoryObj<FastKbdComponent>;

export const Playground: Story = {};
export const Examples: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-kbd [keys]="['⌘', 'K']" />
        <fast-kbd [keys]="['Ctrl', 'S']" />
        <fast-kbd [keys]="['Escape']" />
      </div>
    `,
  }),
};

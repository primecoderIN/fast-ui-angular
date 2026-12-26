import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastStatComponent, FastStatGroupComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastStatComponent> = {
  title: "Patterns/Stat",
  component: FastStatComponent,
  decorators: [moduleMetadata({ imports: [FastStatComponent, FastStatGroupComponent] })],
  args: { label: "Components", value: "166", delta: "+100% parity", trend: "up" },
  argTypes: { trend: { control: "select", options: ["up", "down", "flat"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xs"><fast-stat [label]="label" [value]="value" [delta]="delta" [trend]="trend" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastStatComponent>;

export const Playground: Story = {};

export const StripGroup: Story = {
  render: () => ({
    template: `
      <fast-stat-group variant="strip" [columns]="4">
        <fast-stat label="Components" value="166" helperText="Standalone OnPush" />
        <fast-stat label="APF Entries" value="7" helperText="Modular tree-shaking" />
        <fast-stat label="Design Tokens" value="161" helperText="Light, Dark & RTL" />
        <fast-stat label="Signal Primitives" value="29" helperText="SSR-safe utilities" />
      </fast-stat-group>
    `,
  }),
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSeparatorComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSeparatorComponent> = {
  title: "Components/Separator",
  component: FastSeparatorComponent,
  decorators: [moduleMetadata({ imports: [FastSeparatorComponent] })],
  args: { orientation: "horizontal", label: "Or continue with" },
  argTypes: { orientation: { control: "select", options: ["horizontal", "vertical"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-separator [orientation]="orientation" [label]="label" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastSeparatorComponent>;

export const Playground: Story = {};

export const Vertical: Story = {
  render: () => ({
    template: `
      <div class="flex h-8 items-center gap-3 text-body-sm text-fg">
        <span>Overview</span>
        <fast-separator orientation="vertical" />
        <span>Activity</span>
        <fast-separator orientation="vertical" />
        <span>Settings</span>
      </div>
    `,
  }),
};

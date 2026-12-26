import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAvatarComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastAvatarComponent> = {
  title: "Components/Avatar",
  component: FastAvatarComponent,
  decorators: [moduleMetadata({ imports: [FastAvatarComponent] })],
  args: { name: "Maya Lin", size: "medium" },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: args,
    template: `<fast-avatar [name]="name" [size]="size" />`,
  }),
};

export default meta;
type Story = StoryObj<FastAvatarComponent>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-avatar name="Maya Lin" size="small" />
        <fast-avatar name="Omar Farouk" size="medium" />
        <fast-avatar name="Priya Nair" size="large" />
      </div>
    `,
  }),
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAvatarGroupComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { name: "Maya Lin" },
  { name: "Omar Farouk" },
  { name: "Priya Nair" },
  { name: "Lucas Meyer" },
  { name: "Amina Said" },
];

const meta: Meta<FastAvatarGroupComponent> = {
  title: "Components/AvatarGroup",
  component: FastAvatarGroupComponent,
  decorators: [moduleMetadata({ imports: [FastAvatarGroupComponent] })],
  args: { items: ITEMS, max: 3 },
  render: (args) => ({
    props: args,
    template: `<fast-avatar-group [items]="items" [max]="max" />`,
  }),
};

export default meta;
type Story = StoryObj<FastAvatarGroupComponent>;

export const Playground: Story = {};
export const AllVisible: Story = { args: { max: 5 } };

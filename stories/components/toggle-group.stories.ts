import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Bold, Italic, Underline } from "lucide";
import { FastToggleGroupComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { value: "bold", label: "Bold", icon: Bold, hideLabel: true },
  { value: "italic", label: "Italic", icon: Italic, hideLabel: true },
  { value: "underline", label: "Underline", icon: Underline, hideLabel: true },
];

const meta: Meta<FastToggleGroupComponent> = {
  title: "Components/ToggleGroup",
  component: FastToggleGroupComponent,
  decorators: [moduleMetadata({ imports: [FastToggleGroupComponent] })],
  args: { items: ITEMS, value: ["bold", "italic"], multiple: true, size: "small" },
  render: (args) => ({
    props: args,
    template: `<fast-toggle-group aria-label="Text formatting" [items]="items" [(value)]="value" [multiple]="multiple" [size]="size" />`,
  }),
};

export default meta;
type Story = StoryObj<FastToggleGroupComponent>;

export const Playground: Story = {};

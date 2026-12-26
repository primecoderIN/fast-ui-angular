import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastChipComponent, FastChipGroupComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { value: "accessible", label: "WCAG AA" },
  { value: "rtl", label: "RTL Ready" },
  { value: "signals", label: "Angular Signals" },
  { value: "zoneless", label: "Zoneless" },
];

const meta: Meta<FastChipComponent> = {
  title: "Components/Chip",
  component: FastChipComponent,
  decorators: [moduleMetadata({ imports: [FastChipComponent, FastChipGroupComponent] })],
  args: { checked: true, size: "small", disabled: false },
  argTypes: { size: { control: "select", options: ["small", "medium"] } },
  render: (args) => ({
    props: args,
    template: `<fast-chip [checked]="checked" [size]="size" [disabled]="disabled">Verified components</fast-chip>`,
  }),
};

export default meta;
type Story = StoryObj<FastChipComponent>;

export const Playground: Story = {};

export const Group: Story = {
  render: () => ({
    props: { items: ITEMS, value: ["accessible", "rtl"] },
    template: `<fast-chip-group [items]="items" [value]="value" [multiple]="true" aria-label="Feature filters" />`,
  }),
};

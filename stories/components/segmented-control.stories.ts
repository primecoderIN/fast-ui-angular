import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSegmentedControlComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

const meta: Meta<FastSegmentedControlComponent> = {
  title: "Components/SegmentedControl",
  component: FastSegmentedControlComponent,
  decorators: [moduleMetadata({ imports: [FastSegmentedControlComponent] })],
  args: { items: ITEMS, value: "week" },
  render: (args) => ({
    props: args,
    template: `<fast-segmented-control [items]="items" [(value)]="value" aria-label="Reporting interval" />`,
  }),
};

export default meta;
type Story = StoryObj<FastSegmentedControlComponent>;

export const Playground: Story = {};

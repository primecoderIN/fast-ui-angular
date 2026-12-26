import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastDateRangePickerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastDateRangePickerComponent> = {
  title: "Patterns/DateRangePicker",
  component: FastDateRangePickerComponent,
  decorators: [moduleMetadata({ imports: [FastDateRangePickerComponent] })],
  args: { value: { start: "2026-12-20", end: "2026-12-28" }, placeholder: "Pick start & end dates" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-date-range-picker [(value)]="value" [placeholder]="placeholder" aria-label="Date range" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastDateRangePickerComponent>;

export const Playground: Story = {};

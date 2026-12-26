import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastMonthPickerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastMonthPickerComponent> = {
  title: "Patterns/MonthPicker",
  component: FastMonthPickerComponent,
  decorators: [moduleMetadata({ imports: [FastMonthPickerComponent] })],
  args: { value: "2026-12" },
  render: (args) => ({
    props: args,
    template: `<fast-month-picker [(value)]="value" aria-label="Billing month" />`,
  }),
};

export default meta;
type Story = StoryObj<FastMonthPickerComponent>;

export const Playground: Story = {};

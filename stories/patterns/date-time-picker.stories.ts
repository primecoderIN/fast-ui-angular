import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastDateTimePickerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastDateTimePickerComponent> = {
  title: "Patterns/DateTimePicker",
  component: FastDateTimePickerComponent,
  decorators: [moduleMetadata({ imports: [FastDateTimePickerComponent] })],
  args: { value: "2026-12-24T10:30", mode: "datetime", clearable: true, showSeconds: false },
  argTypes: { mode: { control: "select", options: ["date", "time", "datetime"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-date-time-picker [(value)]="value" [mode]="mode" [clearable]="clearable" [showSeconds]="showSeconds" aria-label="Date and time" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastDateTimePickerComponent>;

export const Playground: Story = {};
export const TimeSliders: Story = {
  args: { value: "14:30:15", mode: "time", showSeconds: true, clearable: true },
};

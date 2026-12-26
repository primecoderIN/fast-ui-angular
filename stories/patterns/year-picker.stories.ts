import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastYearPickerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastYearPickerComponent> = {
  title: "Patterns/YearPicker",
  component: FastYearPickerComponent,
  decorators: [moduleMetadata({ imports: [FastYearPickerComponent] })],
  args: { value: 2026 },
  render: (args) => ({
    props: args,
    template: `<fast-year-picker [(value)]="value" aria-label="Fiscal year" />`,
  }),
};

export default meta;
type Story = StoryObj<FastYearPickerComponent>;

export const Playground: Story = {};

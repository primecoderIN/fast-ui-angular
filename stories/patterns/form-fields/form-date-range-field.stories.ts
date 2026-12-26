import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import type { DateRangeValue } from "@primecoderin/fast-ui-angular";
import { FastFormDateRangeFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormDateRangeFieldComponent> = {
  title: "Patterns/Form fields/FormDateRangeField",
  component: FastFormDateRangeFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormDateRangeFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<DateRangeValue>({ start: "2026-12-20", end: "2026-12-28" }, { nonNullable: true }),
    },
    template: `<div class="max-w-md"><fast-form-date-range-field label="Campaign window" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormDateRangeFieldComponent>;

export const Playground: Story = {};

import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormDateTimeFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormDateTimeFieldComponent> = {
  title: "Patterns/Form fields/FormDateTimeField",
  component: FastFormDateTimeFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormDateTimeFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("2026-12-24T09:00", { nonNullable: true }) },
    template: `<div class="max-w-md"><fast-form-date-time-field label="Deploy timestamp" mode="datetime" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormDateTimeFieldComponent>;

export const Playground: Story = {};

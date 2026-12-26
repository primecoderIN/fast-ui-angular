import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormNumberFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormNumberFieldComponent> = {
  title: "Patterns/Form fields/FormNumberField",
  component: FastFormNumberFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormNumberFieldComponent] })],
  render: () => ({
    props: { control: new FormControl<number | null>(25) },
    template: `<div class="max-w-xs"><fast-form-number-field label="Seat count" [control]="control" [min]="1" [max]="500" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormNumberFieldComponent>;

export const Playground: Story = {};

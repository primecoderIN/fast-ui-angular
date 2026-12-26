import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormSliderFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormSliderFieldComponent> = {
  title: "Patterns/Form fields/FormSliderField",
  component: FastFormSliderFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormSliderFieldComponent] })],
  render: () => ({
    props: { control: new FormControl<number | readonly number[]>(80, { nonNullable: true }) },
    template: `<div class="max-w-md"><fast-form-slider-field label="Alert threshold" [control]="control" [min]="0" [max]="100" [showValue]="true" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormSliderFieldComponent>;

export const Playground: Story = {};

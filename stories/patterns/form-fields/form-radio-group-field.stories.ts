import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormRadioGroupFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormRadioGroupFieldComponent> = {
  title: "Patterns/Form fields/FormRadioGroupField",
  component: FastFormRadioGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormRadioGroupFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("enterprise", { nonNullable: true }),
      options: [
        { value: "team", label: "Team" },
        { value: "enterprise", label: "Enterprise" },
      ],
    },
    template: `<fast-form-radio-group-field label="Plan" [control]="control" [options]="options" orientation="horizontal" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormRadioGroupFieldComponent>;

export const Playground: Story = {};

import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormComboboxFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormComboboxFieldComponent> = {
  title: "Patterns/Form fields/FormComboboxField",
  component: FastFormComboboxFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormComboboxFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("maya", { nonNullable: true }),
      options: [
        { value: "maya", label: "Maya Lin" },
        { value: "omar", label: "Omar Farouk" },
        { value: "priya", label: "Priya Nair" },
      ],
    },
    template: `<div class="max-w-md"><fast-form-combobox-field label="Owner" [control]="control" [options]="options" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormComboboxFieldComponent>;

export const Playground: Story = {};

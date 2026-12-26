import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormSelectFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormSelectFieldComponent> = {
  title: "Patterns/Form fields/FormSelectField",
  component: FastFormSelectFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormSelectFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("ap-south", { nonNullable: true }),
      options: [
        { value: "us-east", label: "US East" },
        { value: "eu-central", label: "EU Central" },
        { value: "ap-south", label: "AP South" },
      ],
    },
    template: `<div class="max-w-md"><fast-form-select-field label="Region" [control]="control" [options]="options" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormSelectFieldComponent>;

export const Playground: Story = {};

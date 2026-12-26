import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormCascaderFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormCascaderFieldComponent> = {
  title: "Patterns/Form fields/FormCascaderField",
  component: FastFormCascaderFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCascaderFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<string[]>(["in", "ka"], { nonNullable: true }),
      options: [
        { value: "in", label: "India", children: [{ value: "ka", label: "Karnataka" }] },
        { value: "us", label: "United States", children: [{ value: "ca", label: "California" }] },
      ],
    },
    template: `<div class="max-w-md"><fast-form-cascader-field label="Location" [control]="control" [options]="options" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormCascaderFieldComponent>;

export const Playground: Story = {};

import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormTreeSelectFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormTreeSelectFieldComponent> = {
  title: "Patterns/Form fields/FormTreeSelectField",
  component: FastFormTreeSelectFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormTreeSelectFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("eng-ui", { nonNullable: true }),
      options: [
        {
          value: "eng",
          label: "Engineering",
          children: [
            { value: "eng-ui", label: "Design Systems" },
            { value: "eng-plat", label: "Platform" },
          ],
        },
      ],
    },
    template: `<div class="max-w-md"><fast-form-tree-select-field label="Department" [control]="control" [options]="options" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormTreeSelectFieldComponent>;

export const Playground: Story = {};

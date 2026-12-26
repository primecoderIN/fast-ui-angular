import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormMultiSelectFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormMultiSelectFieldComponent> = {
  title: "Patterns/Form fields/FormMultiSelectField",
  component: FastFormMultiSelectFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormMultiSelectFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl<string[]>(["read", "write"], { nonNullable: true }),
      options: [
        { value: "read", label: "Read" },
        { value: "write", label: "Write" },
        { value: "admin", label: "Admin" },
      ],
    },
    template: `<div class="max-w-md"><fast-form-multi-select-field label="Permissions" [control]="control" [options]="options" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormMultiSelectFieldComponent>;

export const Playground: Story = {};

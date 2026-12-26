import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormCheckboxFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormCheckboxFieldComponent> = {
  title: "Patterns/Form fields/FormCheckboxField",
  component: FastFormCheckboxFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCheckboxFieldComponent] })],
  render: () => ({
    props: { control: new FormControl(true, { nonNullable: true }) },
    template: `<fast-form-checkbox-field label="Enable audit logs" [control]="control" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormCheckboxFieldComponent>;

export const Playground: Story = {};

import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormSwitchFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormSwitchFieldComponent> = {
  title: "Patterns/Form fields/FormSwitchField",
  component: FastFormSwitchFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormSwitchFieldComponent] })],
  render: () => ({
    props: { control: new FormControl(true, { nonNullable: true }) },
    template: `<fast-form-switch-field label="Production mode" [control]="control" />`,
  }),
};

export default meta;
type Story = StoryObj<FastFormSwitchFieldComponent>;

export const Playground: Story = {};

import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormPhoneFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormPhoneFieldComponent> = {
  title: "Patterns/Form fields/FormPhoneField",
  component: FastFormPhoneFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormPhoneFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("+919876543210", { nonNullable: true }) },
    template: `<div class="max-w-md"><fast-form-phone-field label="Contact phone" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormPhoneFieldComponent>;

export const Playground: Story = {};

import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormMaskedFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormMaskedFieldComponent> = {
  title: "Patterns/Form fields/FormMaskedField",
  component: FastFormMaskedFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormMaskedFieldComponent] })],
  render: () => ({
    props: { control: new FormControl("123456789", { nonNullable: true }) },
    template: `<div class="max-w-md"><fast-form-masked-field label="Tax ID" mask="99-9999999" [control]="control" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormMaskedFieldComponent>;

export const Playground: Story = {};

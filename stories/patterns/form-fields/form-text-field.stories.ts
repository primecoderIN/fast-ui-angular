import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormTextFieldComponent> = {
  title: "Patterns/Form fields/FormTextField",
  component: FastFormTextFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormTextFieldComponent] })],
  render: () => ({
    props: {
      control: new FormControl("acme-angular", {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3)],
      }),
    },
    template: `<div class="max-w-md"><fast-form-text-field label="Workspace name" [control]="control" [required]="true" hint="Shown to everyone on the team." /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFormTextFieldComponent>;

export const Playground: Story = {};

export const Invalid: Story = {
  render: () => {
    const control = new FormControl("", { nonNullable: true, validators: [Validators.required] });
    control.markAsTouched();
    control.setErrors({ required: true });
    return {
      props: { control, formatError: () => "Workspace name is required" },
      template: `<div class="max-w-md"><fast-form-text-field label="Workspace name" [control]="control" [required]="true" [formatError]="formatError" /></div>`,
    };
  },
};

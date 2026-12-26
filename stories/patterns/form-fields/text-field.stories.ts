import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTextFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTextFieldComponent> = {
  title: "Patterns/Form fields/TextField",
  component: FastTextFieldComponent,
  decorators: [moduleMetadata({ imports: [FastTextFieldComponent] })],
  args: {
    label: "Work email",
    value: "maya@acme.io",
    placeholder: "you@company.com",
    hint: "Used for workspace alerts.",
    required: false,
    disabled: false,
    errorMessage: "",
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-text-field [label]="label" [(value)]="value" [placeholder]="placeholder" [hint]="hint" [required]="required" [disabled]="disabled" [errorMessage]="errorMessage" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTextFieldComponent>;

export const Playground: Story = {};
export const Invalid: Story = { args: { required: true, errorMessage: "Work email is required." } };
export const Password: Story = {
  render: () => ({
    props: { value: "s3cret" },
    template: `<div class="max-w-md"><fast-text-field label="Password" type="password" [passwordReveal]="true" [(value)]="value" /></div>`,
  }),
};

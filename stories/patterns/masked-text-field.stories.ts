import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastMaskedTextFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastMaskedTextFieldComponent> = {
  title: "Patterns/MaskedTextField",
  component: FastMaskedTextFieldComponent,
  decorators: [moduleMetadata({ imports: [FastMaskedTextFieldComponent] })],
  args: {
    label: "Card number",
    mask: "9999-9999-9999-9999",
    value: "4242424242424242",
    placeholder: "0000-0000-0000-0000",
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-masked-text-field [label]="label" [mask]="mask" [(value)]="value" [placeholder]="placeholder" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastMaskedTextFieldComponent>;

export const Playground: Story = {};

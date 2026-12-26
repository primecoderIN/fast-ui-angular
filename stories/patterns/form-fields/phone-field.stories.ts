import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastPhoneFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastPhoneFieldComponent> = {
  title: "Patterns/Form fields/PhoneField",
  component: FastPhoneFieldComponent,
  decorators: [moduleMetadata({ imports: [FastPhoneFieldComponent] })],
  args: { label: "Phone", value: "+15552345678" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-phone-field [label]="label" [(value)]="value" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastPhoneFieldComponent>;

export const Playground: Story = {};

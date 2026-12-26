import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastRadioGroupFieldComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual (-20%)" },
];

const meta: Meta<FastRadioGroupFieldComponent> = {
  title: "Patterns/Form fields/RadioGroupField",
  component: FastRadioGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [FastRadioGroupFieldComponent] })],
  args: { label: "Billing cycle", value: "annual", options: OPTIONS, orientation: "horizontal" },
  argTypes: { orientation: { control: "select", options: ["horizontal", "vertical"] } },
  render: (args) => ({
    props: args,
    template: `<fast-radio-group-field [label]="label" [(value)]="value" [options]="options" [orientation]="orientation" />`,
  }),
};

export default meta;
type Story = StoryObj<FastRadioGroupFieldComponent>;

export const Playground: Story = {};

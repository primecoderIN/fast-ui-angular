import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSelectFieldComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  { value: "us-east", label: "US East (Virginia)" },
  { value: "eu-central", label: "EU Central (Frankfurt)" },
  { value: "ap-south", label: "AP South (Mumbai)" },
];

const meta: Meta<FastSelectFieldComponent> = {
  title: "Patterns/Form fields/SelectField",
  component: FastSelectFieldComponent,
  decorators: [moduleMetadata({ imports: [FastSelectFieldComponent] })],
  args: { label: "Region", value: "us-east", options: OPTIONS },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-select-field [label]="label" [(value)]="value" [options]="options" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastSelectFieldComponent>;

export const Playground: Story = {};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCheckboxGroupFieldComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  { value: "email", label: "Email" },
  { value: "slack", label: "Slack" },
  { value: "webhook", label: "Webhook" },
];

const meta: Meta<FastCheckboxGroupFieldComponent> = {
  title: "Patterns/Form fields/CheckboxGroupField",
  component: FastCheckboxGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [FastCheckboxGroupFieldComponent] })],
  args: { label: "Notifications", value: ["email"], options: OPTIONS, orientation: "horizontal" },
  argTypes: { orientation: { control: "select", options: ["horizontal", "vertical"] } },
  render: (args) => ({
    props: args,
    template: `<fast-checkbox-group-field [label]="label" [(value)]="value" [options]="options" [orientation]="orientation" />`,
  }),
};

export default meta;
type Story = StoryObj<FastCheckboxGroupFieldComponent>;

export const Playground: Story = {};

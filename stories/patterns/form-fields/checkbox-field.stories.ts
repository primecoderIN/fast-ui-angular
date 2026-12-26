import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCheckboxFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCheckboxFieldComponent> = {
  title: "Patterns/Form fields/CheckboxField",
  component: FastCheckboxFieldComponent,
  decorators: [moduleMetadata({ imports: [FastCheckboxFieldComponent] })],
  args: { label: "Send me a daily summary", checked: true, disabled: false },
  render: (args) => ({
    props: args,
    template: `<fast-checkbox-field [label]="label" [(checked)]="checked" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<FastCheckboxFieldComponent>;

export const Playground: Story = {};

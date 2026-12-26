import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSwitchFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSwitchFieldComponent> = {
  title: "Patterns/Form fields/SwitchField",
  component: FastSwitchFieldComponent,
  decorators: [moduleMetadata({ imports: [FastSwitchFieldComponent] })],
  args: { label: "Auto-save drafts", description: "Persist changes every 5 seconds.", checked: true, disabled: false },
  render: (args) => ({
    props: args,
    template: `<fast-switch-field [label]="label" [description]="description" [(checked)]="checked" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<FastSwitchFieldComponent>;

export const Playground: Story = {};

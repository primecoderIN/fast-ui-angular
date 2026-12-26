import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastEditableTextComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastEditableTextComponent> = {
  title: "Patterns/EditableText",
  component: FastEditableTextComponent,
  decorators: [moduleMetadata({ imports: [FastEditableTextComponent] })],
  args: { value: "Q4 Design System Rollout" },
  render: (args) => ({
    props: args,
    template: `<fast-editable-text [(value)]="value" />`,
  }),
};

export default meta;
type Story = StoryObj<FastEditableTextComponent>;

export const Playground: Story = {};

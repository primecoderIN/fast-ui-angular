import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastColorPickerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastColorPickerComponent> = {
  title: "Patterns/ColorPicker",
  component: FastColorPickerComponent,
  decorators: [moduleMetadata({ imports: [FastColorPickerComponent] })],
  args: { value: "#00c5c1" },
  render: (args) => ({
    props: args,
    template: `<fast-color-picker [(value)]="value" aria-label="Brand colour" />`,
  }),
};

export default meta;
type Story = StoryObj<FastColorPickerComponent>;

export const Playground: Story = {};

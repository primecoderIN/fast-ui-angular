import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastComboboxComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  { value: "angular", label: "Angular 22" },
  { value: "analog", label: "AnalogJS" },
  { value: "nx", label: "Nx Workspace" },
];

const meta: Meta<FastComboboxComponent> = {
  title: "Patterns/Combobox",
  component: FastComboboxComponent,
  decorators: [moduleMetadata({ imports: [FastComboboxComponent] })],
  args: { value: "angular", options: OPTIONS, placeholder: "Pick framework" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-combobox [(value)]="value" [options]="options" [placeholder]="placeholder" aria-label="Framework" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastComboboxComponent>;

export const Playground: Story = {};

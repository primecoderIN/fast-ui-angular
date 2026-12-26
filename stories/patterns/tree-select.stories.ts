import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTreeSelectComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  {
    value: "eng",
    label: "Engineering",
    children: [
      { value: "eng-ui", label: "Design Systems" },
      { value: "eng-core", label: "Core Platform" },
    ],
  },
  { value: "product", label: "Product" },
];

const meta: Meta<FastTreeSelectComponent> = {
  title: "Patterns/TreeSelect",
  component: FastTreeSelectComponent,
  decorators: [moduleMetadata({ imports: [FastTreeSelectComponent] })],
  args: { value: "eng-ui", options: OPTIONS, placeholder: "Select department" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-tree-select [(value)]="value" [options]="options" [placeholder]="placeholder" aria-label="Department" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTreeSelectComponent>;

export const Playground: Story = {};

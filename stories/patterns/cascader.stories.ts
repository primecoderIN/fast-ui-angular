import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCascaderComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  {
    value: "in",
    label: "India",
    children: [
      { value: "ka", label: "Karnataka" },
      { value: "mh", label: "Maharashtra" },
    ],
  },
  {
    value: "us",
    label: "United States",
    children: [
      { value: "ca", label: "California" },
      { value: "ny", label: "New York" },
    ],
  },
];

const meta: Meta<FastCascaderComponent> = {
  title: "Patterns/Cascader",
  component: FastCascaderComponent,
  decorators: [moduleMetadata({ imports: [FastCascaderComponent] })],
  args: { value: ["in", "ka"], options: OPTIONS, placeholder: "Country / State" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-cascader [(value)]="value" [options]="options" [placeholder]="placeholder" aria-label="Location" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastCascaderComponent>;

export const Playground: Story = {};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastMultiSelectComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  { value: "ts", label: "TypeScript" },
  { value: "a11y", label: "WCAG AA" },
  { value: "tailwind", label: "Tailwind 4" },
  { value: "signals", label: "Signals" },
];

const meta: Meta<FastMultiSelectComponent> = {
  title: "Patterns/MultiSelect",
  component: FastMultiSelectComponent,
  decorators: [moduleMetadata({ imports: [FastMultiSelectComponent] })],
  args: { value: ["ts", "a11y"], options: OPTIONS, placeholder: "Select skills" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-multi-select [(value)]="value" [options]="options" [placeholder]="placeholder" aria-label="Skills" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastMultiSelectComponent>;

export const Playground: Story = {};

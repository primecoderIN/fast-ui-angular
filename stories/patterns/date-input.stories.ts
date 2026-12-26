import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastDateInputComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastDateInputComponent> = {
  title: "Patterns/DateInput",
  component: FastDateInputComponent,
  decorators: [moduleMetadata({ imports: [FastDateInputComponent] })],
  args: { value: "2026-12-24", clearable: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xs"><fast-date-input [(value)]="value" [clearable]="clearable" aria-label="Launch date" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastDateInputComponent>;

export const Playground: Story = {};

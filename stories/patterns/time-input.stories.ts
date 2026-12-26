import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTimeInputComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTimeInputComponent> = {
  title: "Patterns/TimeInput",
  component: FastTimeInputComponent,
  decorators: [moduleMetadata({ imports: [FastTimeInputComponent] })],
  args: { value: "14:30", hourCycle: 12, clearable: true },
  argTypes: { hourCycle: { control: "select", options: [12, 24] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xs"><fast-time-input [(value)]="value" [hourCycle]="hourCycle" [clearable]="clearable" aria-label="Meeting time" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTimeInputComponent>;

export const Playground: Story = {};

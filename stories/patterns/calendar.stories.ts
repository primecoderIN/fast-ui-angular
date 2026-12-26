import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCalendarComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCalendarComponent> = {
  title: "Patterns/Calendar",
  component: FastCalendarComponent,
  decorators: [moduleMetadata({ imports: [FastCalendarComponent] })],
  args: { value: "2026-12-24" },
  render: (args) => ({
    props: args,
    template: `<div class="w-fit rounded-lg border border-line bg-surface p-2"><fast-calendar [(value)]="value" aria-label="Single date calendar" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastCalendarComponent>;

export const Playground: Story = {};

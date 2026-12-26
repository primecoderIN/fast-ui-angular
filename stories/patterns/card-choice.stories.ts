import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCardChoiceComponent } from "@primecoderin/fast-ui-angular";

const OPTIONS = [
  { value: "starter", title: "Starter", description: "Up to 5 seats" },
  { value: "pro", title: "Enterprise", description: "Unlimited seats & SSO" },
];

const meta: Meta<FastCardChoiceComponent> = {
  title: "Patterns/CardChoice",
  component: FastCardChoiceComponent,
  decorators: [moduleMetadata({ imports: [FastCardChoiceComponent] })],
  args: { value: "pro", options: OPTIONS, columns: 2 },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xl"><fast-card-choice [(value)]="value" [options]="options" [columns]="columns" aria-label="Plan tier" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastCardChoiceComponent>;

export const Playground: Story = {};

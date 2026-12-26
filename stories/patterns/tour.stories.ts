import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastTourComponent } from "@primecoderin/fast-ui-angular";

const STEPS = [
  {
    id: "s1",
    targetSelector: "#sb-tour-step1",
    title: "Step 1: Primary action",
    description: "Spotlights real DOM targets with keyboard Escape support.",
  },
  {
    id: "s2",
    targetSelector: "#sb-tour-step2",
    title: "Step 2: Secondary action",
    description: "Advances smoothly across interactive onboarding steps.",
  },
];

const meta: Meta<FastTourComponent> = {
  title: "Patterns/Tour",
  component: FastTourComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastTourComponent] })],
  args: { open: false, steps: STEPS },
  render: (args) => ({
    props: args,
    template: `
      <div class="flex flex-wrap gap-3">
        <fast-button id="sb-tour-step1" variant="primary" (clicked)="open = true">Start tour</fast-button>
        <fast-button id="sb-tour-step2" variant="secondary">Secondary target</fast-button>
      </div>
      <fast-tour [(open)]="open" [steps]="steps" />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTourComponent>;

export const Playground: Story = {};

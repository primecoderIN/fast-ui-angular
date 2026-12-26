import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastStepperComponent } from "@primecoderin/fast-ui-angular";

const STEPS = [
  { id: "1", label: "Install" },
  { id: "2", label: "Configure" },
  { id: "3", label: "Theme" },
  { id: "4", label: "Deploy" },
];

const meta: Meta<FastStepperComponent> = {
  title: "Patterns/Stepper",
  component: FastStepperComponent,
  decorators: [moduleMetadata({ imports: [FastStepperComponent] })],
  args: { steps: STEPS, activeStep: 1, clickable: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xl"><fast-stepper [steps]="steps" [(activeStep)]="activeStep" [clickable]="clickable" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastStepperComponent>;

export const Playground: Story = {};

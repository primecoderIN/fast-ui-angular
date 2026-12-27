import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastStepperComponent, type StepperStep } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const CHECKOUT_STEPS: readonly StepperStep[] = [
  { id: "cart", label: "Cart", description: "Review your items" },
  { id: "address", label: "Address", description: "Where to deliver" },
  { id: "payment", label: "Payment", description: "How to pay" },
  { id: "done", label: "Confirmation" },
];

const ERROR_STEPS: readonly StepperStep[] = [
  { id: "cart", label: "Cart" },
  { id: "address", label: "Address", error: true },
  { id: "payment", label: "Payment" },
];

@Component({
  selector: "sb-stepper-clickable-demo",
  imports: [FastStepperComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xl flex-col gap-3">
      <fast-stepper
        aria-label="Checkout progress"
        [steps]="steps"
        [activeStep]="activeStep()"
        [clickable]="true"
        (stepClick)="onStepClick($event)"
      />
      <code class="text-caption text-fg-secondary">activeStep: {{ activeStep() }}</code>
    </div>
  `,
})
class StepperClickableDemo {
  readonly steps = CHECKOUT_STEPS;
  readonly activeStep = signal(2);

  onStepClick(index: number): void {
    this.activeStep.set(index);
  }
}

const meta: Meta<FastStepperComponent> = {
  title: "Patterns/Stepper",
  component: FastStepperComponent,
  decorators: [moduleMetadata({ imports: [FastStepperComponent] })],
  args: {
    ariaLabel: "Checkout progress",
    activeStep: 1,
    orientation: "horizontal",
    clickable: false,
    labels: { navigation: "Checkout progress", completed: "Completed", error: "Needs attention" },
    steps: CHECKOUT_STEPS,
  },
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-xl">
        <fast-stepper
          [steps]="steps"
          [(activeStep)]="activeStep"
          [orientation]="orientation"
          [clickable]="clickable"
          [labels]="labels"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastStepperComponent>;

/** Steps before `activeStep` render as completed, the current step carries `aria-current="step"`, and later steps remain upcoming. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(4);
    await expect(items[1]).toHaveAttribute("aria-current", "step");
    await expect(items[0]).toHaveTextContent("Completed");
    await expect(items[2]).not.toHaveTextContent("Completed");
  },
};

/** Vertical orientation stacks steps with logical-start connector lines for sidebar wizards and narrow viewports. */
export const Vertical: Story = {
  args: { orientation: "vertical", activeStep: 2 },
};

/** A step with `error: true` renders the error indicator icon and announces `labels.error` to screen readers. */
export const WithError: Story = {
  args: { activeStep: 2, steps: ERROR_STEPS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")[1]).toHaveTextContent("Needs attention");
  },
};

/** An error on the active step displays the error icon while preserving `aria-current="step"`. */
export const ErrorOnCurrent: Story = {
  args: { activeStep: 1, steps: ERROR_STEPS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole("listitem");
    await expect(items[1]).toHaveAttribute("aria-current", "step");
    await expect(items[1]).toHaveTextContent("Needs attention");
    await expect(items.filter((item) => item.hasAttribute("aria-current"))).toHaveLength(1);
  },
};

/** When `activeStep` equals `steps.length`, every step renders in the completed state. */
export const Finished: Story = {
  args: { activeStep: 4 },
};

/** With `clickable`, Tab moves across non-current step buttons and Enter or Space jumps directly to that step. */
export const Keyboard: Story = {
  args: { activeStep: 2, clickable: true },
  ...keyboardFocus("button"),
};

/** Clicking or pressing Enter/Space on non-current step buttons updates `activeStep` and emits `stepClick`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [StepperClickableDemo] })],
  render: () => ({ template: `<sb-stepper-clickable-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("button")).toHaveLength(3);

    await userEvent.click(canvas.getByRole("button", { name: /^Cart/ }));
    await expect(canvas.getByText("activeStep: 0")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");

    const addressBtn = canvas.getByRole("button", { name: /^Address/ });
    addressBtn.focus();
    await expect(addressBtn).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("activeStep: 1")).toBeVisible();
  },
};

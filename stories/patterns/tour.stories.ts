import { ChangeDetectionStrategy, Component, effect, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent, FastTourComponent, type TourLabels, type TourStep } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const STEPS: readonly TourStep[] = [
  {
    id: "new",
    targetSelector: "#sb-tour-new",
    title: "Create an order",
    description: "Start a new order from here.",
  },
  {
    id: "search",
    targetSelector: "[data-sb-tour='search']",
    title: "Find anything",
    description: "Search orders, customers and products.",
  },
  {
    id: "account",
    target: () => document.getElementById("sb-tour-account"),
    title: "Your account",
    description: "Settings and sign out.",
  },
];

const LABELS: TourLabels = {
  next: "Next",
  previous: "Back",
  finish: "Done",
  skip: "Skip",
  close: "Close tour",
  progress: (step: number, total: number) => `Step ${String(step)} of ${String(total)}`,
};

@Component({
  selector: "sb-tour-demo",
  imports: [FastButtonComponent, FastTourComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-80 flex-col gap-6 p-8">
      <div class="flex items-center gap-3">
        <fast-button id="sb-tour-new" variant="primary">New order</fast-button>
        <input
          data-sb-tour="search"
          aria-label="Search"
          placeholder="Search"
          class="h-10.5 rounded-md border border-line bg-surface px-3 text-body-sm text-fg outline-none focus:border-primary-active"
        />
        <span class="flex-1"></span>
        <fast-button id="sb-tour-account" variant="secondary">Account</fast-button>
      </div>
      <div class="flex items-center gap-4">
        <fast-button variant="subtle" (clicked)="startTour()">Start the tour</fast-button>
        <code class="text-caption text-fg-secondary"> step: {{ step() }} | finished: {{ finishedCount() }} </code>
      </div>
      <fast-tour
        [steps]="steps"
        [labels]="labels"
        [open]="open()"
        (openChange)="open.set($event)"
        [currentStep]="step()"
        (currentStepChange)="step.set($event)"
        (finished)="finishedCount.set(finishedCount() + 1)"
      />
    </div>
  `,
})
class TourDemo {
  readonly initialOpen = input<boolean>(false);
  readonly steps = STEPS;
  readonly labels = LABELS;
  readonly open = signal(false);
  readonly step = signal(0);
  readonly finishedCount = signal(0);

  constructor() {
    effect(() => {
      this.open.set(this.initialOpen());
    });
  }

  startTour(): void {
    this.step.set(0);
    this.open.set(true);
  }
}

const meta: Meta<FastTourComponent> = {
  title: "Patterns/Tour",
  component: FastTourComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastTourComponent, TourDemo] })],
  parameters: { layout: "fullscreen" },
  args: {
    open: false,
    steps: STEPS,
    currentStep: 0,
    labels: LABELS,
  },
  render: (args) => ({
    props: args,
    template: `<sb-tour-demo [initialOpen]="open ?? false" />`,
  }),
};

export default meta;
type Story = StoryObj<FastTourComponent>;

/** Click "Start the tour" to open the spotlighted onboarding walkthrough across DOM targets (CSS selectors or element callbacks). */
export const Playground: Story = {};

/** Rendered open inside an isolated iframe so the Docs page previews the active spotlight card without blocking surrounding documentation. */
export const OpenSpotlight: Story = {
  args: { open: true },
  parameters: { docs: { story: { inline: false, iframeHeight: 380 } } },
  play: async () => {
    const card = await screen.findByRole("dialog", { name: "Create an order" });
    await expect(card).toHaveTextContent("Step 1 of 3");
    await expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
  },
};

/** Tab focuses the launcher button; once open, focus moves to each step heading so screen readers announce it, and Escape exits restoring focus. */
export const Keyboard: Story = {
  ...keyboardFocus("#sb-tour-new button"),
};

/** Verifies opening from keyboard, heading focus on step transitions, Escape closing the tour, and restoring focus to the opener button. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  args: { open: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const start = canvas.getByRole("button", { name: "Start the tour" });
    start.focus();
    await userEvent.keyboard("{Enter}");

    await screen.findByRole("dialog", { name: "Create an order" });
    await waitFor(() => expect(screen.getByRole("heading", { name: "Create an order" })).toHaveFocus());

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Find anything" })).toHaveFocus());
    await expect(canvas.getByText(/step: 1/)).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(start).toHaveFocus());
  },
};

/** Steps advance forward and backward across CSS-selector and callback targets; clicking Done finishes the tour and emits `finished`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { open: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await screen.findByRole("dialog", { name: "Create an order" });

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Find anything" })).toBeVisible());
    await expect(canvas.getByText(/step: 1/)).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Create an order" })).toBeVisible());

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Find anything" })).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Your account" })).toBeVisible());

    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText(/finished: 1/)).toBeVisible();
  },
};

/** Escape and the close button dismiss the tour; interacting with non-blocking background controls does not close it. */
export const EndingInteractions: Story = {
  tags: ["!autodocs"],
  args: { open: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await screen.findByRole("dialog", { name: "Create an order" });

    await userEvent.click(canvas.getByLabelText("Search"));
    await expect(screen.getByRole("dialog", { name: "Create an order" })).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(canvas.getByRole("button", { name: "Start the tour" }));
    await screen.findByRole("dialog", { name: "Create an order" });
    await userEvent.click(screen.getByRole("button", { name: "Close tour" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

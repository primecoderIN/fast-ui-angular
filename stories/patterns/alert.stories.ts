import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastAlertComponent, FastButtonComponent, type AlertTone } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const TONES: readonly { tone: AlertTone; title: string; description: string }[] = [
  { tone: "success", title: "Changes saved", description: "The new settings apply from now on." },
  { tone: "warning", title: "Storage almost full", description: "You have used 92% of your storage." },
  { tone: "error", title: "Payment method declined", description: "Update the card before the next billing date." },
  { tone: "info", title: "Update available", description: "Version 4.2 fixes the export of large reports." },
  { tone: "neutral", title: "Maintenance window", description: "Read-only mode runs Sunday 02:00–03:00 UTC." },
];

@Component({
  selector: "sb-alert-interactive",
  imports: [FastAlertComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-140 flex-col gap-3">
      @if (visible()) {
        <fast-alert
          tone="warning"
          title="Storage almost full"
          description="You have used 92% of your storage."
          actionLabel="Manage storage"
          [dismissible]="true"
          dismissLabel="Dismiss"
          (actionClick)="actions.set(actions() + 1)"
          (dismissed)="visible.set(false); dismissals.set(dismissals() + 1)"
        />
      } @else {
        <fast-button size="small" variant="secondary" (clicked)="visible.set(true)">Show alert again</fast-button>
      }
      <code class="text-caption text-fg-secondary">actions: {{ actions() }}, dismissed: {{ dismissals() }}</code>
    </div>
  `,
})
class AlertInteractiveHostComponent {
  protected readonly visible = signal(true);
  protected readonly actions = signal(0);
  protected readonly dismissals = signal(0);
}

const meta: Meta<FastAlertComponent> = {
  title: "Patterns/Alert",
  component: FastAlertComponent,
  decorators: [moduleMetadata({ imports: [FastAlertComponent] })],
  args: {
    tone: "info",
    title: "Update available",
    description: "Version 4.2 fixes the export of large reports.",
    actionLabel: undefined,
    dismissible: false,
    dismissLabel: "Dismiss",
  },
  argTypes: {
    tone: { control: "select", options: ["success", "warning", "error", "info", "neutral"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-140">
        <fast-alert
          [tone]="tone"
          [title]="title"
          [description]="description"
          [actionLabel]="actionLabel"
          [dismissible]="dismissible"
          [dismissLabel]="dismissLabel"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAlertComponent>;

/** An error alert announces immediately (`role="alert"`); all other tones use a polite status region (`role="status"`). */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Update available");
  },
};

/** All five semantic tones (`success`, `warning`, `error`, `info`, `neutral`) with matching icons and contrast-checked surfaces. */
export const Tones: Story = {
  render: () => ({
    props: { tones: TONES },
    template: `
      <div class="flex max-w-140 flex-col gap-3">
        @for (item of tones; track item.tone) {
          <fast-alert [tone]="item.tone" [title]="item.title" [description]="item.description" />
        }
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("Payment method declined");
    await expect(canvas.getAllByRole("status")).toHaveLength(4);
  },
};

/** Inline action button paired with a dismiss control (`actionLabel` and `dismissible`). */
export const WithActionAndClose: Story = {
  args: {
    tone: "warning",
    title: "Storage almost full",
    description: "You have used 92% of your storage.",
    actionLabel: "Manage storage",
    dismissible: true,
    dismissLabel: "Dismiss",
  },
};

/** Dismissible alert controlled by parent state so users can dismiss and restore the banner. */
export const Dismissible: Story = {
  decorators: [moduleMetadata({ imports: [AlertInteractiveHostComponent] })],
  render: () => ({
    template: `<sb-alert-interactive />`,
  }),
};

/** Tab moves focus across the inline action button and dismiss icon button; Enter or Space activates them. */
export const Keyboard: Story = {
  args: {
    tone: "warning",
    title: "Storage almost full",
    description: "You have used 92% of your storage.",
    actionLabel: "Manage storage",
    dismissible: true,
    dismissLabel: "Dismiss",
  },
  ...keyboardFocus("button"),
};

/** Clicking the action button emits `actionClick` and clicking Dismiss emits `dismissed` while preserving status semantics. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [AlertInteractiveHostComponent] })],
  render: () => ({
    template: `<sb-alert-interactive />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Storage almost full");
    await userEvent.click(canvas.getByRole("button", { name: "Manage storage" }));
    await expect(canvas.getByText("actions: 1, dismissed: 0")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
    await expect(canvas.getByText("actions: 1, dismissed: 1")).toBeVisible();
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
  },
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Check, Clock, Package, ShieldAlert, Truck } from "lucide";
import { expect, within } from "storybook/test";
import { FastTimelineComponent, type TimelineEvent } from "@primecoderin/fast-ui-angular";

const ORDER_EVENTS: readonly TimelineEvent[] = [
  {
    id: "delivered",
    title: "Delivered",
    time: "Today, 14:05",
    dateTime: "2026-10-24T14:05",
    tone: "success",
    icon: Check,
    description: "Left with the neighbour at number 12.",
  },
  {
    id: "shipped",
    title: "Shipped",
    time: "Yesterday, 09:30",
    dateTime: "2026-10-23T09:30",
    tone: "info",
    icon: Truck,
  },
  { id: "paid", title: "Payment received", time: "22 October, 18:12", dateTime: "2026-10-22T18:12" },
  { id: "placed", title: "Order placed", time: "22 October, 18:10", dateTime: "2026-10-22T18:10" },
];

const PROBLEM_EVENTS: readonly TimelineEvent[] = [
  {
    id: "failed",
    title: "Payment failed",
    time: "Today, 10:00",
    tone: "error",
    icon: ShieldAlert,
    description: "The card was declined by the issuing bank.",
  },
  { id: "retry", title: "Waiting for a new payment method", tone: "warning", icon: Clock },
];

const TONE_EVENTS: readonly TimelineEvent[] = [
  { id: "n", title: "Neutral event", time: "09:00", tone: "neutral" },
  { id: "i", title: "Info event", time: "09:15", tone: "info", icon: Package },
  { id: "s", title: "Success event", time: "09:30", tone: "success", icon: Check },
  { id: "w", title: "Warning event", time: "09:45", tone: "warning" },
  { id: "e", title: "Error event", time: "10:00", tone: "error" },
  { id: "p", title: "Pending event", time: "10:15", tone: "pending" },
  { id: "r", title: "Reserved event", time: "10:30", tone: "reserved" },
];

const meta: Meta<FastTimelineComponent> = {
  title: "Patterns/Timeline",
  component: FastTimelineComponent,
  decorators: [moduleMetadata({ imports: [FastTimelineComponent] })],
  args: {
    ariaLabel: "Order history",
    events: ORDER_EVENTS,
    compact: false,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-90">
        <fast-timeline [events]="events" [compact]="compact" [aria-label]="ariaLabelText" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTimelineComponent>;

/** Semantic ordered list (`<ol>`) with `<time datetime>`, tinted tone indicators, icons, and vertical connectors. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list", { name: "Order history" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.getByText("Today, 14:05")).toHaveAttribute("datetime", "2026-10-24T14:05");
  },
};

/** Error and warning tones highlighting exceptions or stalled workflow states. */
export const WithProblem: Story = {
  args: {
    ariaLabel: "Payment activity",
    events: PROBLEM_EVENTS,
  },
};

/** Compact vertical rhythm (`compact: true`) for tight side panels and audit drawers. */
export const Compact: Story = {
  args: { compact: true },
};

/** All seven semantic marker tones (`neutral`, `info`, `success`, `warning`, `error`, `pending`, `reserved`). */
export const Tones: Story = {
  args: {
    ariaLabel: "Status tones",
    events: TONE_EVENTS,
    compact: true,
  },
};

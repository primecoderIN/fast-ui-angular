import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastNotificationListComponent,
  type NotificationItem,
  type NotificationListLabels,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const LABELS: NotificationListLabels = {
  list: "Notifications",
  unread: "Unread",
  markRead: "Mark as read",
  dismiss: "Dismiss notification",
  empty: "All caught up — no notifications.",
};

const INITIAL_ITEMS: readonly NotificationItem[] = [
  {
    id: "n-1",
    title: "Invoice #2041 paid",
    description: "Northwind Ltd paid $1,420.00 via bank transfer.",
    timestamp: "2m ago",
    unread: true,
    tone: "success",
    action: { label: "View receipt" },
  },
  {
    id: "n-2",
    title: "Storage threshold reached",
    description: "Workspace usage crossed 80% of the monthly quota.",
    timestamp: "1h ago",
    unread: true,
    tone: "warning",
  },
  {
    id: "n-3",
    title: "Export ready",
    description: "Monthly ledger CSV is ready to download.",
    timestamp: "Yesterday",
    unread: false,
    tone: "info",
  },
];

@Component({
  selector: "sb-notification-list-playground-demo",
  imports: [FastNotificationListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-140">
      <fast-notification-list
        [items]="items()"
        [labels]="labels"
        (markRead)="onMarkRead($event)"
        (dismiss)="onDismiss($event)"
      />
    </div>
  `,
})
class NotificationListPlaygroundDemo {
  readonly labels = LABELS;
  readonly items = signal<readonly NotificationItem[]>(INITIAL_ITEMS);

  onMarkRead(id: string): void {
    this.items.update((list) => list.map((item) => (item.id === id ? { ...item, unread: false, read: true } : item)));
  }

  onDismiss(id: string): void {
    this.items.update((list) => list.filter((item) => item.id !== id));
  }
}

@Component({
  selector: "sb-notification-list-interactions-demo",
  imports: [FastButtonComponent, FastNotificationListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-140 flex-col gap-3">
      <div class="flex items-center justify-between">
        <span class="text-body-sm text-fg-secondary">Last action: {{ lastAction() }}</span>
        <fast-button variant="secondary" size="small" (clicked)="items.set([])">Clear all</fast-button>
      </div>
      <fast-notification-list
        [items]="items()"
        [labels]="labels"
        (markRead)="onMarkRead($event)"
        (dismiss)="onDismiss($event)"
      />
    </div>
  `,
})
class NotificationListInteractionsDemo {
  readonly labels: NotificationListLabels = {
    list: "Notifications",
    unread: "Unread",
    markRead: "Mark as read",
    dismiss: "Dismiss",
    empty: "No notifications",
  };
  readonly lastAction = signal("None");
  readonly items = signal<readonly NotificationItem[]>([
    {
      id: "1",
      title: "Build succeeded",
      description: "Release 1.2.0 passed all checks.",
      timestamp: "Just now",
      unread: true,
      tone: "success",
      action: {
        label: "Inspect",
        onClick: () => this.lastAction.set("Inspect"),
      },
    },
    {
      id: "2",
      title: "Storage warning",
      description: "Workspace usage crossed 80%.",
      timestamp: "10m ago",
      unread: false,
      tone: "warning",
    },
  ]);

  onMarkRead(id: string): void {
    this.items.update((list) => list.map((item) => (item.id === id ? { ...item, unread: false, read: true } : item)));
  }

  onDismiss(id: string): void {
    this.items.update((list) => list.filter((item) => item.id !== id));
  }
}

const meta: Meta<FastNotificationListComponent> = {
  title: "Patterns/NotificationList",
  component: FastNotificationListComponent,
  decorators: [moduleMetadata({ imports: [FastNotificationListComponent] })],
  args: {
    items: INITIAL_ITEMS,
    labels: LABELS,
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-140">
        <fast-notification-list [items]="items" [labels]="labels" [aria-label]="ariaLabel" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastNotificationListComponent>;

/** Persistent inbox notifications with unread highlight, semantic tone icons, timestamps, inline actions, and dismiss controls. */
export const Playground: Story = {
  decorators: [moduleMetadata({ imports: [NotificationListPlaygroundDemo] })],
  render: () => ({ template: `<sb-notification-list-playground-demo />` }),
};

/** Renders the configured `labels.empty` message when all notifications have been dismissed. */
export const Empty: Story = {
  args: { items: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("All caught up — no notifications.")).toBeVisible();
  },
};

/** All five alert tones (`success`, `info`, `warning`, `error`, `neutral`) rendered together for comparison. */
export const Tones: Story = {
  args: {
    items: [
      { id: "t1", title: "Deployment complete", timestamp: "1m ago", tone: "success", unread: true },
      { id: "t2", title: "New API version available", timestamp: "5m ago", tone: "info", unread: false },
      { id: "t3", title: "Rate limit nearing 90%", timestamp: "12m ago", tone: "warning", unread: true },
      { id: "t4", title: "Webhook delivery failed", timestamp: "20m ago", tone: "error", unread: true },
      { id: "t5", title: "Weekly summary archived", timestamp: "1d ago", tone: "neutral", unread: false },
    ],
  },
};

/** Tab reaches inline action buttons, mark-as-read buttons, and dismiss buttons; focus moves smoothly to the next row after removal. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies `data-unread` state, inline action callback, marking read via keyboard, dismissing rows with focus transfer, and empty fallback. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [NotificationListInteractionsDemo] })],
  render: () => ({ template: `<sb-notification-list-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Notifications" });
    const rows = within(list).getAllByRole("listitem");
    await expect(rows).toHaveLength(2);
    await expect(rows[0]).toHaveAttribute("data-unread", "");
    await expect(rows[1]).not.toHaveAttribute("data-unread");

    await userEvent.click(canvas.getByRole("button", { name: "Inspect" }));
    await expect(canvas.getByText("Last action: Inspect")).toBeVisible();

    const markRead = canvas.getByRole("button", { name: "Mark as read: Build succeeded" });
    markRead.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByRole("button", { name: "Mark as read: Build succeeded" })).not.toBeInTheDocument();
    await expect(rows[0]).not.toHaveAttribute("data-unread");

    const firstDismiss = canvas.getByRole("button", { name: "Dismiss: Build succeeded" });
    firstDismiss.focus();
    await userEvent.keyboard("{Enter}");
    const secondDismiss = canvas.getByRole("button", { name: "Dismiss: Storage warning" });
    await waitFor(() => expect(secondDismiss).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("No notifications")).toBeVisible();
  },
};

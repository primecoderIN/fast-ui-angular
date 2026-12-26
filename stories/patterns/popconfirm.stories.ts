import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Trash2 } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent, FastPopconfirmComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-popconfirm-async-demo",
  imports: [FastButtonComponent, FastPopconfirmComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-4">
      <fast-popconfirm
        title="Archive this project?"
        description="Archived projects become read-only until restored."
        confirmLabel="Archive"
        cancelLabel="Cancel"
        tone="warning"
        [onConfirmAction]="handleConfirm"
      >
        <fast-button slot="trigger" variant="secondary">Archive project</fast-button>
      </fast-popconfirm>
      <span class="text-body-sm text-fg-secondary">{{ status() }}</span>
    </div>
  `,
})
class PopconfirmAsyncDemo {
  readonly status = signal("Ready");

  readonly handleConfirm = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 60));
    this.status.set("Archived");
  };
}

@Component({
  selector: "sb-popconfirm-interactions-demo",
  imports: [FastButtonComponent, FastPopconfirmComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-3">
      <fast-popconfirm
        title="Delete this item?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        [onConfirmAction]="handleConfirm"
        (cancelled)="cancelled.set(cancelled() + 1)"
      >
        <fast-button slot="trigger" variant="destructive">Delete item</fast-button>
      </fast-popconfirm>
      <p class="m-0 text-body-sm text-fg-secondary">Confirmed: {{ confirmed() }}, Cancelled: {{ cancelled() }}</p>
    </div>
  `,
})
class PopconfirmInteractionsDemo {
  readonly confirmed = signal(0);
  readonly cancelled = signal(0);

  readonly handleConfirm = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 40));
    this.confirmed.update((c) => c + 1);
  };
}

const meta: Meta<FastPopconfirmComponent> = {
  title: "Patterns/Popconfirm",
  component: FastPopconfirmComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastPopconfirmComponent] })],
  args: {
    title: "Archive this project?",
    description: "Archived projects become read-only until restored.",
    confirmLabel: "Archive",
    cancelLabel: "Cancel",
    tone: "warning",
    placement: "top-center",
    disabled: false,
    loading: false,
  },
  argTypes: {
    tone: { control: "select", options: ["warning", "danger", "destructive", "info"] },
    placement: {
      control: "select",
      options: ["top-start", "top-center", "top-end", "bottom-start", "bottom-center", "bottom-end"],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-popconfirm
        [title]="title"
        [description]="description"
        [confirmLabel]="confirmLabel"
        [cancelLabel]="cancelLabel"
        [tone]="tone"
        [placement]="placement"
        [disabled]="disabled"
        [loading]="loading"
      >
        <fast-button slot="trigger" variant="secondary">Archive project</fast-button>
      </fast-popconfirm>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastPopconfirmComponent>;

/** Compact confirmation bubble anchored beside its trigger button (`role="alertdialog"`). */
export const Playground: Story = {};

/** `tone="danger"` pairs a red warning icon with a destructive confirm action button. */
export const Danger: Story = {
  render: () => ({
    props: { trashIcon: Trash2 },
    template: `
      <fast-popconfirm
        title="Delete INV-2041?"
        description="This permanently removes the invoice and its audit trail."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
      >
        <fast-button slot="trigger" variant="destructive" [icon]="trashIcon">Delete invoice</fast-button>
      </fast-popconfirm>
    `,
  }),
};

/** `tone="info"` for non-destructive confirmations such as publishing or sending. */
export const InfoTone: Story = {
  render: () => ({
    template: `
      <fast-popconfirm
        title="Publish changes now?"
        description="All subscribers will see the updated guide immediately."
        confirmLabel="Publish"
        cancelLabel="Not yet"
        tone="info"
      >
        <fast-button slot="trigger" variant="primary">Publish draft</fast-button>
      </fast-popconfirm>
    `,
  }),
};

/** Returning a Promise from `onConfirmAction` keeps the bubble open with a busy confirm button until resolved. */
export const AsyncConfirm: Story = {
  decorators: [moduleMetadata({ imports: [PopconfirmAsyncDemo] })],
  render: () => ({ template: `<sb-popconfirm-async-demo />` }),
};

/** Disabled popconfirm suppresses opening even when the trigger is clicked. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Enter or Space on the trigger opens the alertdialog with initial focus on Cancel; Escape closes and returns focus to the trigger. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies initial focus on Cancel, Escape/Cancel restoring focus and emitting `cancelled`, and async `onConfirmAction` closing once settled. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [PopconfirmInteractionsDemo] })],
  render: () => ({ template: `<sb-popconfirm-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Delete item" });
    await userEvent.click(trigger);

    const dialog = await screen.findByRole("alertdialog", { name: "Delete this item?" });
    const cancelBtn = within(dialog).getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(cancelBtn).toHaveFocus());

    await userEvent.click(cancelBtn);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(canvas.getByText("Confirmed: 0, Cancelled: 1")).toBeVisible();

    await userEvent.click(trigger);
    const secondDialog = await screen.findByRole("alertdialog", { name: "Delete this item?" });
    await userEvent.click(within(secondDialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(canvas.getByText("Confirmed: 1, Cancelled: 1")).toBeVisible();
  },
};

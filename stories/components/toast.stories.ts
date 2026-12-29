import { ChangeDetectionStrategy, Component, DestroyRef, inject } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastAppToasterComponent,
  FastButtonComponent,
  FastDesignSystemProviderComponent,
  FastToastService,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "sb-toast-demo",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-3">
      <fast-button variant="secondary" (clicked)="toast.success('Your changes were saved.')">Success</fast-button>
      <fast-button variant="secondary" (clicked)="toast.error('The server did not respond. Try again in a minute.')">
        Error
      </fast-button>
      <fast-button variant="secondary" (clicked)="toast.warning('Two items need your attention.')">Warning</fast-button>
      <fast-button variant="secondary" (clicked)="toast.info('A new version is available.')">Info</fast-button>
      <fast-button variant="primary" (clicked)="toast.info('Your workspace branding is active.', { tone: 'brand' })">
        Brand
      </fast-button>
      <fast-button variant="outline" (clicked)="triggerPromise()">Promise (async)</fast-button>
      <fast-button variant="subtle" (clicked)="triggerSync()">Same id (replaces)</fast-button>
    </div>
  `,
})
class ToastDemoComponent {
  readonly toast = inject(FastToastService);
  private syncCount = 0;

  constructor() {
    this.toast.clearAll();
    inject(DestroyRef).onDestroy(() => this.toast.clearAll());
  }

  protected triggerPromise(): void {
    void this.toast.promise(new Promise<string>((resolve) => setTimeout(() => resolve("42 records"), 300)), {
      loading: "Saving records...",
      success: (summary) => `Saved ${summary}.`,
      error: "Save failed.",
    });
  }

  protected triggerSync(): void {
    this.syncCount += 1;
    this.toast.info(`Synced batch #${this.syncCount}`, { id: "sync" });
  }
}

@Component({
  selector: "sb-toast-translated",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button variant="primary" (clicked)="toast.success('Die Änderungen wurden gespeichert.')"
      >Speichern</fast-button
    >
  `,
})
class ToastTranslatedComponent {
  readonly toast = inject(FastToastService);

  constructor() {
    this.toast.clearAll();
    inject(DestroyRef).onDestroy(() => this.toast.clearAll());
  }
}

const shownToasts = (region: HTMLElement) => region.querySelectorAll("[role='status'], [role='alert']");

const meta: Meta<FastAppToasterComponent> = {
  title: "Components/Toast",
  component: FastAppToasterComponent,
  decorators: [
    moduleMetadata({
      imports: [ToastDemoComponent, ToastTranslatedComponent, FastDesignSystemProviderComponent],
    }),
  ],
  render: () => ({ template: `<sb-toast-demo />` }),
  parameters: {
    docs: {
      description: {
        component: [
          "Raise a toast from any component via `inject(FastToastService)` (or `injectAppToast()` from `/signals`):",
          "`toast.success(message)`, `error`, `warning`, `info`, `loading`, `update`, and `toast.promise(asyncTask, { loading, success, error })`.",
          "The toaster (`<fast-app-toaster>`) is hosted once by `FastDesignSystemProviderComponent`, which accepts",
          "localised titles, region name, and dismiss label via `[toastLabels]`.",
          "Toasts remain visible for 5 seconds with life bars pausing on hover or focus; at most 4 are shown at once.",
          "Passing an `id` replaces the matching visible toast instead of stacking another.",
          'Errors announce assertively (`role="alert"`), other intents politely (`role="status"`), and `F6` jumps focus into the stack.',
        ].join(" "),
      },
    },
  },
};

export default meta;
type Story = StoryObj<FastAppToasterComponent>;

/** A trigger for each toast intent, a brand-toned update, and a keyed toast that replaces itself in place. */
export const Playground: Story = {};

/**
 * Toasts appear in the notifications region with intent titles and dismiss buttons; error toasts announce via
 * `role="alert"` and brand-toned info toasts keep the `"Update"` heading.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Success" }));
    const notifications = screen.getByRole("region", { name: "Notifications" });
    const toast = await within(notifications).findByRole("status");
    await expect(toast).toHaveTextContent("Success");
    await expect(toast).toHaveTextContent("Your changes were saved.");

    await userEvent.click(within(toast).getByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => expect(shownToasts(notifications)).toHaveLength(0));

    await userEvent.click(canvas.getByRole("button", { name: "Error" }));
    const alertToast = await within(notifications).findByRole("alert");
    await expect(alertToast).toHaveTextContent("The server did not respond.");

    await userEvent.click(canvas.getByRole("button", { name: "Brand" }));
    const brandToast = await within(notifications).findByRole("status");
    await expect(brandToast).toHaveTextContent("Update");
    await expect(brandToast).toHaveTextContent("Your workspace branding is active.");
  },
};

/**
 * `F6` jumps keyboard focus into the toast stack's dismiss button, and pressing Enter dismisses the toast and
 * returns focus to the button that originally held focus.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const success = canvas.getByRole("button", { name: "Success" });
    success.focus();
    await userEvent.keyboard("{Enter}");

    const notifications = screen.getByRole("region", { name: "Notifications" });
    await within(notifications).findByRole("status");

    await userEvent.keyboard("{F6}");
    const dismiss = within(notifications).getByRole("button", { name: "Dismiss notification" });
    await expect(dismiss).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(shownToasts(notifications)).toHaveLength(0));
    await waitFor(() => expect(success).toHaveFocus());
  },
};

/**
 * Raising a toast with the same `id` replaces the existing entry instead of stacking a duplicate and mounts a
 * fresh life-bar element (`data-key` increments) so its timer animation restarts from full.
 */
export const SameIdInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Same id (replaces)" });
    await userEvent.click(button);

    const notifications = screen.getByRole("region", { name: "Notifications" });
    const toast = await within(notifications).findByRole("status");
    const firstBar = toast.querySelector("i");
    await expect(firstBar).not.toBeNull();
    await expect(firstBar).toHaveAttribute("data-key", "1");

    await userEvent.click(button);
    await waitFor(() => expect(shownToasts(notifications)).toHaveLength(1));
    await waitFor(() => {
      const nextBar = toast.querySelector("i");
      expect(nextBar).not.toBe(firstBar);
      expect(nextBar).toHaveAttribute("data-key", "2");
    });
  },
};

/** At most four toasts stay visible simultaneously; raising a fifth and sixth evicts the oldest entries. */
export const LimitInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const kind of ["Success", "Warning", "Info", "Success", "Warning", "Info"]) {
      await userEvent.click(canvas.getByRole("button", { name: kind }));
    }
    const notifications = screen.getByRole("region", { name: "Notifications" });
    await waitFor(() => expect(shownToasts(notifications)).toHaveLength(4));
  },
};

/**
 * `toast.promise(...)` displays a persistent loading toast and transitions it in-place to success (or error) once
 * the promise settles.
 */
export const PromiseLifecycle: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Promise (async)" }));
    const notifications = screen.getByRole("region", { name: "Notifications" });
    await waitFor(() => expect(within(notifications).getByRole("status")).toHaveTextContent("Saved 42 records."));
  },
};

/**
 * Region name, intent headings, and dismiss button labels follow `FastDesignSystemProviderComponent`'s
 * `[toastLabels]` input for localised applications.
 */
export const TranslatedLabels: Story = {
  tags: ["!autodocs"],
  parameters: {
    toastLabels: {
      titles: { success: "Erfolg", warning: "Achtung", error: "Fehlgeschlagen", info: "Hinweis" },
      dismiss: "Benachrichtigung schließen",
      region: "Benachrichtigungen",
    },
  },
  render: () => ({ template: `<sb-toast-translated />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    const notifications = screen.getByRole("region", { name: "Benachrichtigungen" });
    const toast = await within(notifications).findByRole("status");
    await expect(toast).toHaveTextContent("Erfolg");
    await expect(toast).toHaveTextContent("Die Änderungen wurden gespeichert.");
    await expect(within(toast).getByRole("button", { name: "Benachrichtigung schließen" })).toBeVisible();
  },
};

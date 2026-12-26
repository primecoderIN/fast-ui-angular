import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { ShieldCheck, Sparkles } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FAST_DIALOG_DATA,
  FAST_DIALOG_REF,
  FastButtonComponent,
  FastConfirmService,
  FastDialogRef,
  FastDialogService,
  FastDrawerService,
  FastUiToastService,
  type DrawerSide,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-sample-modal-body",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-4">
      <p class="m-0 text-body-sm text-fg-body">
        Programmatic overlay payload: <strong class="text-fg">{{ data.message }}</strong>
      </p>
      <div class="flex justify-end gap-2">
        <fast-button variant="secondary" size="small" (clicked)="ref.close(false)">Cancel</fast-button>
        <fast-button variant="primary" size="small" (clicked)="ref.close(true)">Confirm</fast-button>
      </div>
    </div>
  `,
})
class SampleModalBody {
  readonly data = inject<{ message: string }>(FAST_DIALOG_DATA);
  readonly ref = inject<FastDialogRef<boolean>>(FAST_DIALOG_REF);
}

@Component({
  selector: "sb-overlay-services-demo",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap gap-2">
        <fast-button variant="primary" (clicked)="openDialog()">FastDialogService</fast-button>
        <fast-button variant="secondary" (clicked)="openDrawer('end')">FastDrawerService</fast-button>
        <fast-button variant="destructive" (clicked)="openConfirm()">FastConfirmService</fast-button>
      </div>
      <p class="m-0 text-caption text-fg-secondary">
        Last result: <strong class="text-fg">{{ lastResult() }}</strong>
      </p>
    </div>
  `,
})
class OverlayServicesDemo {
  private readonly dialogs = inject(FastDialogService);
  private readonly drawers = inject(FastDrawerService);
  private readonly confirms = inject(FastConfirmService);
  private readonly toast = inject(FastUiToastService);
  readonly lastResult = signal("none");

  async openDialog(): Promise<void> {
    const ref = this.dialogs.open(SampleModalBody, {
      eyebrow: "Programmatic Overlay",
      title: "Programmatic Dialog",
      description: "Opened via FastDialogService without template boilerplate.",
      icon: Sparkles,
      data: { message: "Hello from FAST_DIALOG_DATA!" },
    });
    const result = await ref.afterClosed();
    this.lastResult.set(`dialog => ${String(result)}`);
  }

  async openDrawer(side: DrawerSide): Promise<void> {
    const ref = this.drawers.open(SampleModalBody, {
      title: "Programmatic Drawer",
      description: "Slides from the logical end edge (flips automatically in RTL).",
      side,
      data: { message: `Drawer body on side="${side}"` },
    });
    const result = await ref.afterClosed();
    this.lastResult.set(`drawer => ${String(result)}`);
  }

  async openConfirm(): Promise<void> {
    const ok = await this.confirms.confirm({
      title: "Delete environment?",
      description: "All preview deployments in staging will be removed.",
      confirmLabel: "Delete",
      cancelLabel: "Keep",
      tone: "destructive",
    });
    this.lastResult.set(`confirm => ${String(ok)}`);
    if (ok) this.toast.success("Environment deleted");
  }
}

@Component({
  selector: "sb-overlay-drawer-sides-demo",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap gap-2">
        <fast-button variant="secondary" (clicked)="open('end')">End (default)</fast-button>
        <fast-button variant="secondary" (clicked)="open('start')">Start</fast-button>
        <fast-button variant="secondary" (clicked)="open('top')">Top</fast-button>
        <fast-button variant="secondary" (clicked)="open('bottom')">Bottom</fast-button>
      </div>
      <code class="text-caption text-fg-secondary">last side: {{ lastSide() }}</code>
    </div>
  `,
})
class OverlayDrawerSidesDemo {
  private readonly drawers = inject(FastDrawerService);
  readonly lastSide = signal("none");

  async open(side: DrawerSide): Promise<void> {
    this.lastSide.set(side);
    const ref = this.drawers.open(SampleModalBody, {
      title: `Drawer (${side})`,
      description: "Logical drawer edges automatically mirror in right-to-left mode.",
      side,
      data: { message: `Opened from ${side} edge` },
    });
    await ref.afterClosed();
  }
}

@Component({
  selector: "sb-overlay-dialog-sizes-demo",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-2">
      <fast-button variant="secondary" (clicked)="open('narrow')">Narrow (420px)</fast-button>
      <fast-button variant="secondary" (clicked)="open('default')">Default (560px)</fast-button>
      <fast-button variant="secondary" (clicked)="open('wide')">Wide (760px)</fast-button>
    </div>
  `,
})
class OverlayDialogSizesDemo {
  private readonly dialogs = inject(FastDialogService);

  open(size: "narrow" | "default" | "wide"): void {
    this.dialogs.open(SampleModalBody, {
      title: `Dialog (${size})`,
      eyebrow: "Size preset",
      description: `Max width preset for "${size}" dialogs.`,
      icon: ShieldCheck,
      size,
      data: { message: `size="${size}"` },
    });
  }
}

const meta: Meta = {
  title: "Patterns/OverlayServices",
  decorators: [moduleMetadata({ imports: [OverlayServicesDemo] })],
  render: () => ({ template: `<sb-overlay-services-demo />` }),
  parameters: {
    docs: {
      description: {
        component:
          "Imperative `@angular/cdk/overlay` services (`FastDialogService`, `FastDrawerService`, `FastConfirmService`) with typed `FAST_DIALOG_DATA`, `FAST_DIALOG_REF`, focus trapping, scroll lock, and promise + signal close handles.",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Imperative launchers for `FastDialogService`, `FastDrawerService`, and `FastConfirmService` with typed `afterClosed()` results. */
export const Playground: Story = {};

/** Logical drawer placements (`end`, `start`, `top`, `bottom`) that flip horizontally in RTL layouts. */
export const DrawerSides: Story = {
  decorators: [moduleMetadata({ imports: [OverlayDrawerSidesDemo] })],
  render: () => ({ template: `<sb-overlay-drawer-sides-demo />` }),
};

/** Dialog width presets (`narrow`, `default`, `wide`) with header icon tile and eyebrow label. */
export const DialogSizes: Story = {
  decorators: [moduleMetadata({ imports: [OverlayDialogSizesDemo] })],
  render: () => ({ template: `<sb-overlay-dialog-sizes-demo />` }),
};

/** Tab focuses each service launcher; opened overlays trap focus inside the panel, dismiss on Escape, and restore focus to the opener button. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Opens `FastDialogService`, verifies `FAST_DIALOG_DATA` injection and `afterClosed()`, then confirms `FastConfirmService` `alertdialog`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialogBtn = canvas.getByRole("button", { name: "FastDialogService" });
    await userEvent.click(dialogBtn);

    const dialog = await screen.findByRole("dialog", { name: "Programmatic Dialog" });
    await expect(within(dialog).getByText("Hello from FAST_DIALOG_DATA!")).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("dialog => true")).toBeVisible();
    await waitFor(() => expect(dialogBtn).toHaveFocus());

    const confirmBtn = canvas.getByRole("button", { name: "FastConfirmService" });
    await userEvent.click(confirmBtn);
    const alertDialog = await screen.findByRole("alertdialog", { name: "Delete environment?" });
    await userEvent.click(within(alertDialog).getByRole("button", { name: "Keep" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("confirm => false")).toBeVisible();
    await waitFor(() => expect(confirmBtn).toHaveFocus());
  },
};

/** Opens `FastDrawerService`, dismisses via Escape (resolving `undefined`), and restores focus to the trigger button. */
export const DrawerInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const drawerBtn = canvas.getByRole("button", { name: "FastDrawerService" });
    await userEvent.click(drawerBtn);

    const drawer = await screen.findByRole("dialog", { name: "Programmatic Drawer" });
    await expect(within(drawer).getByText('Drawer body on side="end"')).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("drawer => undefined")).toBeVisible();
    await waitFor(() => expect(drawerBtn).toHaveFocus());
  },
};

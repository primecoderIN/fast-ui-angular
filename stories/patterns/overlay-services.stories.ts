import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import {
  FAST_DIALOG_DATA,
  FAST_DIALOG_REF,
  FastButtonComponent,
  FastConfirmService,
  FastDialogRef,
  FastDialogService,
  FastDrawerService,
  FastUiToastService,
} from "@primecoderin/fast-ui-angular";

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
        <fast-button variant="secondary" (clicked)="openDrawer()">FastDrawerService</fast-button>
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
      title: "Programmatic Dialog",
      description: "Opened via FastDialogService without template boilerplate.",
      data: { message: "Hello from FAST_DIALOG_DATA!" },
    });
    const result = await ref.afterClosed();
    this.lastResult.set(`dialog => ${String(result)}`);
  }

  async openDrawer(): Promise<void> {
    const ref = this.drawers.open(SampleModalBody, {
      title: "Programmatic Drawer",
      description: "Slides from the logical end edge (flips automatically in RTL).",
      side: "end",
      data: { message: "Drawer body via CDK Portal" },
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

export const Playground: Story = {};

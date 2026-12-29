import { ChangeDetectionStrategy, Component, input, linkedSignal, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FolderKanban, Trash2 } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastDialogComponent,
  FastDrawerComponent,
  FastSelectFieldComponent,
  FastTextFieldComponent,
  type FastIconNode,
  type SelectOption,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const TEAM_OPTIONS: readonly SelectOption[] = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
];

@Component({
  selector: "sb-dialog-host",
  imports: [FastButtonComponent, FastDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-2">
      <fast-button variant="primary" (clicked)="open.set(true)">Open dialog</fast-button>
      <fast-dialog
        [(open)]="open"
        [title]="title()"
        [eyebrow]="eyebrow()"
        [description]="description()"
        [icon]="icon()"
        [closeLabel]="closeLabel()"
        [modalType]="modalType()"
        [size]="size()"
      >
        <p class="m-0 text-body-sm text-fg-secondary">{{ bodyText() }}</p>
        <div slot="actions" class="flex gap-2">
          <fast-button variant="secondary" (clicked)="closeWith('cancel')">Cancel</fast-button>
          <fast-button [variant]="modalType() === 'alert' ? 'destructive' : 'primary'" (clicked)="closeWith('confirm')">
            {{ confirmLabel() }}
          </fast-button>
        </div>
      </fast-dialog>
      <code class="text-caption text-fg-secondary">last action: {{ lastAction() || "none" }}</code>
    </div>
  `,
})
class DialogStoryHostComponent {
  readonly initialOpen = input<boolean>(false);
  readonly title = input<string>("Rename project");
  readonly eyebrow = input<string | undefined>("Project settings");
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<FastIconNode | null>(FolderKanban);
  readonly closeLabel = input<string | undefined>("Close");
  readonly modalType = input<"modal" | "alert">("modal");
  readonly size = input<"narrow" | "default" | "wide">("narrow");
  readonly bodyText = input<string>("The project keeps its members and tasks; only its name changes.");
  readonly confirmLabel = input<string>("Save");

  protected readonly open = linkedSignal(() => this.initialOpen());
  protected readonly lastAction = signal("");

  protected closeWith(action: string): void {
    this.lastAction.set(action);
    this.open.set(false);
  }
}

@Component({
  selector: "sb-dialog-form-host",
  imports: [FastButtonComponent, FastDialogComponent, FastTextFieldComponent, FastSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button variant="primary" (clicked)="open.set(true)">New project</fast-button>
    <fast-dialog
      [(open)]="open"
      title="New project"
      eyebrow="Project settings"
      [icon]="folderIcon"
      closeLabel="Close"
      size="default"
    >
      <div class="grid gap-5 sm:grid-cols-2">
        <fast-text-field label="Project name" size="large" [required]="true" [(value)]="name" />
        <fast-select-field
          label="Team"
          size="large"
          placeholder="Choose a team"
          [options]="teamOptions"
          [(value)]="team"
        />
      </div>
      <div slot="actions" class="flex gap-2">
        <fast-button variant="secondary" (clicked)="open.set(false)">Cancel</fast-button>
        <fast-button variant="primary" (clicked)="open.set(false)">Create project</fast-button>
      </div>
    </fast-dialog>
  `,
})
class DialogFormHostComponent {
  protected readonly folderIcon = FolderKanban;
  protected readonly teamOptions = TEAM_OPTIONS;
  protected readonly open = signal(false);
  protected readonly name = signal("");
  protected readonly team = signal("");
}

@Component({
  selector: "sb-dialog-sizes-host",
  imports: [FastButtonComponent, FastDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-2">
      <fast-button variant="secondary" (clicked)="openSize('narrow')">Narrow (480px)</fast-button>
      <fast-button variant="secondary" (clicked)="openSize('default')">Default (800px)</fast-button>
      <fast-button variant="secondary" (clicked)="openSize('wide')">Wide (940px)</fast-button>
    </div>
    <fast-dialog [(open)]="open" [size]="activeSize()" [title]="'Dialog size: ' + activeSize()" closeLabel="Close">
      <p class="m-0 text-body-sm text-fg-secondary">
        Dialogs automatically cap height to the viewport and scroll long body content while keeping header and footer
        pinned.
      </p>
      <div slot="actions" class="flex gap-2">
        <fast-button variant="primary" (clicked)="open.set(false)">Done</fast-button>
      </div>
    </fast-dialog>
  `,
})
class DialogSizesHostComponent {
  protected readonly open = signal(false);
  protected readonly activeSize = signal<"narrow" | "default" | "wide">("default");

  protected openSize(size: "narrow" | "default" | "wide"): void {
    this.activeSize.set(size);
    this.open.set(true);
  }
}

@Component({
  selector: "sb-dialog-stacked-host",
  imports: [FastButtonComponent, FastDialogComponent, FastDrawerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button variant="secondary" (clicked)="drawerOpen.set(true)">Open Inspector Drawer</fast-button>
    <fast-drawer [(open)]="drawerOpen" title="Inspector Drawer" resizable>
      <div class="flex flex-col gap-3">
        <p class="m-0 text-body-sm text-fg-secondary">
          Open a stacked confirmation dialog from inside this drawer. Pressing Escape closes only the dialog first via
          <code>FastOverlayStackService</code>.
        </p>
        <div>
          <fast-button variant="primary" size="small" (clicked)="dialogOpen.set(true)">Open stacked Dialog</fast-button>
        </div>
      </div>
    </fast-drawer>
    <fast-dialog [(open)]="dialogOpen" size="narrow" title="Confirm change" closeLabel="Close">
      <p class="m-0 text-body-sm text-fg-secondary">This dialog layers automatically above the underlying drawer.</p>
      <div slot="actions" class="flex gap-2">
        <fast-button variant="secondary" (clicked)="dialogOpen.set(false)">Cancel</fast-button>
        <fast-button variant="primary" (clicked)="dialogOpen.set(false)">Confirm</fast-button>
      </div>
    </fast-dialog>
  `,
})
class DialogStackedHostComponent {
  protected readonly drawerOpen = signal(false);
  protected readonly dialogOpen = signal(false);
}

const meta: Meta<FastDialogComponent> = {
  title: "Patterns/Dialog",
  component: FastDialogComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastDialogComponent,
        DialogStoryHostComponent,
        DialogFormHostComponent,
        DialogSizesHostComponent,
        DialogStackedHostComponent,
      ],
    }),
  ],
  args: {
    open: false,
    title: "Rename project",
    eyebrow: "Project settings",
    closeLabel: "Close",
    size: "narrow",
    modalType: "modal",
  },
  argTypes: {
    size: { control: "select", options: ["narrow", "default", "wide"] },
    modalType: { control: "select", options: ["modal", "alert"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-dialog-host
        [initialOpen]="open"
        [title]="title"
        [eyebrow]="eyebrow"
        [closeLabel]="closeLabel"
        [modalType]="modalType"
        [size]="size"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDialogComponent>;

/** Modal dialog with eyebrow, icon tile, scrollable body, and footer actions ordered with Cancel before the primary action. */
export const Playground: Story = {};

/** A dialog containing form fields focuses the first editable field on open and traps Tab focus inside. */
export const WithForm: Story = {
  render: () => ({
    template: `<sb-dialog-form-host />`,
  }),
};

/** Three preset widths (`narrow`, `default`, `wide`) adapting smoothly on smaller viewports. */
export const Sizes: Story = {
  render: () => ({
    template: `<sb-dialog-sizes-host />`,
  }),
};

/**
 * `modalType="alert"` renders `role="alertdialog"`, hides the close button, and blocks Escape and backdrop dismissal
 * until the user explicitly chooses an action.
 */
export const Alert: Story = {
  render: () => ({
    props: { trashIcon: Trash2 },
    template: `
      <sb-dialog-host
        modalType="alert"
        title="Delete project?"
        [eyebrow]="undefined"
        [icon]="trashIcon"
        [closeLabel]="undefined"
        bodyText="Its 12 tasks are deleted with it. This cannot be undone."
        confirmLabel="Delete"
      />
    `,
  }),
};

/** Opening moves focus inside the dialog and traps Tab; Escape closes standard modals and restores focus to the trigger button. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Cancel, the header Close button, and Escape each close a standard modal dialog and return focus to the opener. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const open = canvas.getByRole("button", { name: "Open dialog" });

    await userEvent.click(open);
    const dialog = await findOpenPopup("dialog", { name: "Rename project" });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(open);
    const again = await findOpenPopup("dialog", { name: "Rename project" });
    await userEvent.click(within(again).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Rename project" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(open).toHaveFocus());
  },
};

/** Dialog with fields moves initial focus directly into the first field and traps Tab cycling inside the modal. */
export const FormInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-dialog-form-host />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "New project" }));
    const dialog = await findOpenPopup("dialog", { name: "New project" });
    await waitFor(() => expect(within(dialog).getByRole("textbox", { name: "Project name" })).toHaveFocus());

    for (let press = 0; press < 6; press += 1) {
      await userEvent.tab();
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    }
  },
};

/** Alert dialogs ignore Escape and backdrop clicks, closing only when the user clicks an explicit action button. */
export const AlertInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: { trashIcon: Trash2 },
    template: `
      <sb-dialog-host
        modalType="alert"
        title="Delete project?"
        [eyebrow]="undefined"
        [icon]="trashIcon"
        [closeLabel]="undefined"
        bodyText="Its 12 tasks are deleted with it. This cannot be undone."
        confirmLabel="Delete"
      />
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await findOpenPopup("alertdialog", { name: "Delete project?" });
    await userEvent.keyboard("{Escape}");
    if (dialog.parentElement) await userEvent.click(dialog.parentElement);
    await expect(dialog).toBeVisible();

    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  },
};

/**
 * Nested overlays coordinated by `FastOverlayStackService`: opening a Dialog over a Drawer gives the Dialog a higher
 * `z-index` and ensures Escape dismisses only the topmost layer first.
 */
export const StackedOverDrawer: Story = {
  render: () => ({
    template: `<sb-dialog-stacked-host />`,
  }),
};

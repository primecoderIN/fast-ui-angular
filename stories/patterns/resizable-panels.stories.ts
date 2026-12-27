import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastResizablePanelsComponent,
  type ResizablePanel,
  type ResizablePanelsLabels,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const PANELS: readonly ResizablePanel[] = [
  { id: "list", label: "Inbox", content: "14 unread messages waiting for triage.", defaultSize: 30, minSize: 15 },
  { id: "detail", label: "Message", content: "Select a thread on the left to inspect its full history." },
];

const THREE_PANELS: readonly ResizablePanel[] = [
  { id: "a", label: "Folders", content: "Inbox, Sent, Drafts, Archive", defaultSize: 20 },
  { id: "b", label: "List", content: "Conversation threads", defaultSize: 30 },
  { id: "c", label: "Message", content: "Full message body and attachments" },
];

const LABELS: ResizablePanelsLabels = {
  resizeHandle: (index: number) => `Resize panels ${String(index + 1)} and ${String(index + 2)}`,
};

const settle = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });

@Component({
  selector: "sb-resizable-panels-demo",
  imports: [FastResizablePanelsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-160 flex-col gap-3">
      <fast-resizable-panels
        [panels]="panels"
        [labels]="labels"
        aria-label="Mail"
        className="h-64"
        (sizesChange)="sizes.set($event)"
      />
      <code class="text-caption text-fg-secondary">sizes: {{ roundedSizes() }}</code>
    </div>
  `,
})
class ResizablePanelsDemo {
  readonly panels = PANELS;
  readonly labels = LABELS;
  readonly sizes = signal<number[]>([30, 70]);
  roundedSizes(): string {
    return JSON.stringify(this.sizes().map((s) => Math.round(s)));
  }
}

@Component({
  selector: "sb-resizable-panels-adding-demo",
  imports: [FastButtonComponent, FastResizablePanelsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-full max-w-160 flex-col gap-3">
      <fast-button variant="secondary" size="small" className="self-start" (clicked)="toggleThird()">
        {{ three() ? "Remove the preview" : "Add a preview" }}
      </fast-button>
      <fast-resizable-panels [panels]="activePanels()" [labels]="labels" aria-label="Mail" className="h-64" />
    </div>
  `,
})
class ResizablePanelsAddingDemo {
  readonly labels = LABELS;
  readonly three = signal(false);

  activePanels(): readonly ResizablePanel[] {
    return this.three()
      ? [...PANELS, { id: "preview", label: "Preview", content: "Attachment preview pane", defaultSize: 25 }]
      : PANELS;
  }

  toggleThird(): void {
    this.three.update((v) => !v);
  }
}

const meta: Meta<FastResizablePanelsComponent> = {
  title: "Patterns/ResizablePanels",
  component: FastResizablePanelsComponent,
  decorators: [moduleMetadata({ imports: [FastResizablePanelsComponent] })],
  args: {
    panels: PANELS,
    labels: LABELS,
    orientation: "horizontal",
    ariaLabel: "Mail",
  },
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="w-full max-w-160">
        <fast-resizable-panels
          [panels]="panels"
          [orientation]="orientation"
          [labels]="labels"
          [aria-label]="ariaLabelText"
          className="h-64"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastResizablePanelsComponent>;

/** Two horizontal split panes starting at 30%/70% separated by a focusable `role="separator"` handle. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const divider = canvas.getByRole("separator", { name: "Resize panels 1 and 2" });
    await expect(divider).toHaveAttribute("aria-valuenow", "30");
    await expect(divider).toHaveAttribute("aria-valuemin", "15");
    await expect(divider).toHaveAttribute("aria-valuemax", "90");
    await expect(divider).toHaveAttribute("aria-orientation", "vertical");
  },
};

/** Vertical orientation stacks panes top-to-bottom with a horizontal resize handle (`aria-orientation="horizontal"`). */
export const Stacked: Story = {
  args: { orientation: "vertical" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  },
};

/** Three-pane layout with two independent resize dividers. */
export const ThreePanels: Story = {
  args: { panels: THREE_PANELS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("separator")).toHaveLength(2);
  },
};

/** Tab focuses the divider handle; reading-order arrows nudge by 1% (10% with Shift), and Home/End jump to min/max bounds. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="separator"]'),
};

/** Verifies arrow stepping, Shift+Arrow 10% jumps, Home/End clamping, and live `sizesChange` output. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [ResizablePanelsDemo] })],
  render: () => ({ template: `<sb-resizable-panels-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const divider = canvas.getByRole("separator");
    divider.focus();

    await userEvent.keyboard(readingKeys().next);
    await expect(divider).toHaveAttribute("aria-valuenow", "31");
    await expect(canvas.getByText("sizes: [31,69]")).toBeVisible();

    await userEvent.keyboard(`{Shift>}${readingKeys().next}{/Shift}`);
    await expect(divider).toHaveAttribute("aria-valuenow", "41");

    await userEvent.keyboard(readingKeys().previous);
    await expect(divider).toHaveAttribute("aria-valuenow", "40");

    await userEvent.keyboard("{End}");
    await expect(divider).toHaveAttribute("aria-valuenow", "90");

    await userEvent.keyboard("{Home}");
    await expect(divider).toHaveAttribute("aria-valuenow", "15");
  },
};

/** Dragging the divider resizes panes proportionally in both LTR and RTL and stops cleanly on pointer release. */
export const DragInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [ResizablePanelsDemo] })],
  render: () => ({ template: `<sb-resizable-panels-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const divider = canvas.getByRole("separator");
    const box = canvasElement.querySelector<HTMLElement>('[role="group"]')?.getBoundingClientRect();
    const at = divider.getBoundingClientRect();
    if (!box) throw new Error("No resizable panel group found");
    const x = at.left + at.width / 2;
    const y = at.top + at.height / 2;
    const shift = (box.width / 5) * (document.documentElement.dir === "rtl" ? -1 : 1);

    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: divider, coords: { clientX: x, clientY: y } },
      { coords: { clientX: x + shift, clientY: y } },
      { keys: "[/MouseLeft]" },
    ]);
    const now = Number(divider.getAttribute("aria-valuenow"));
    await expect(now).toBeGreaterThanOrEqual(48);
    await expect(now).toBeLessThanOrEqual(52);

    await userEvent.pointer({ coords: { clientX: x, clientY: y } });
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", String(now));
  },
};

/** Ignores secondary mouse buttons, tracks only the active `pointerId`, and stops cleanly on `pointercancel`. */
export const DragEndInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [ResizablePanelsDemo] })],
  render: () => ({ template: `<sb-resizable-panels-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const divider = canvas.getByRole("separator");
    const at = divider.getBoundingClientRect();
    const x = at.left + at.width / 2;
    const y = at.top + at.height / 2;
    const shift = 100 * (document.documentElement.dir === "rtl" ? -1 : 1);
    const pointer = (type: string, pointerId: number, clientX: number, button = 0) =>
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId,
        isPrimary: pointerId === 7,
        button,
        clientX,
        clientY: y,
      });

    await userEvent.pointer([
      { keys: "[MouseRight>]", target: divider, coords: { clientX: x, clientY: y } },
      { coords: { clientX: x + shift, clientY: y } },
      { keys: "[/MouseRight]" },
    ]);
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", "30");

    divider.dispatchEvent(pointer("pointerdown", 7, x));
    divider.dispatchEvent(pointer("pointermove", 8, x + shift));
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", "30");

    divider.dispatchEvent(pointer("pointermove", 7, x + shift));
    await waitFor(() => expect(divider).not.toHaveAttribute("aria-valuenow", "30"));
    const moved = divider.getAttribute("aria-valuenow") ?? "";

    divider.dispatchEvent(pointer("pointercancel", 7, x + shift));
    divider.dispatchEvent(pointer("pointermove", 7, x));
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", moved);
  },
};

/** Dynamically adding or removing a panel reconciles existing percentages smoothly (`30/70` + `25` -> `24/56/20`). */
export const AddingPanels: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [ResizablePanelsAddingDemo] })],
  render: () => ({ template: `<sb-resizable-panels-adding-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-valuenow", "30");

    await userEvent.click(canvas.getByRole("button", { name: "Add a preview" }));
    const dividers = canvas.getAllByRole("separator");
    await expect(dividers).toHaveLength(2);
    await expect(dividers[0]).toHaveAttribute("aria-valuenow", "24");
    await expect(dividers[1]).toHaveAttribute("aria-valuenow", "56");

    await userEvent.click(canvas.getByRole("button", { name: "Remove the preview" }));
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-valuenow", "30");
  },
};

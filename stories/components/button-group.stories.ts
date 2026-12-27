import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Download, Save, Trash2 } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastButtonGroupComponent,
  FastSplitButtonComponent,
  type SplitButtonItem,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const SAVE_ITEMS: readonly SplitButtonItem[] = [
  { id: "draft", label: "Save as draft" },
  { id: "publish", label: "Save and publish" },
  { id: "discard", label: "Discard changes", icon: Trash2, destructive: true },
];

const EXPORT_ITEMS: readonly SplitButtonItem[] = [
  { id: "csv", label: "Export CSV" },
  { id: "pdf", label: "Export PDF" },
];

@Component({
  selector: "sb-split-button-interactions",
  imports: [FastSplitButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-3">
      <fast-split-button
        variant="primary"
        label="Save"
        menuLabel="More save options"
        [items]="items"
        (primaryClick)="last.set('Save')"
        (itemSelect)="last.set($event.label)"
      />
      <p class="m-0 text-body-sm text-fg-secondary">Last: {{ last() }}</p>
    </div>
  `,
})
class SplitButtonInteractionsHostComponent {
  protected readonly items = SAVE_ITEMS;
  protected readonly last = signal("None");
}

const meta: Meta<FastButtonGroupComponent> = {
  title: "Components/ButtonGroup",
  component: FastButtonGroupComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastButtonComponent,
        FastButtonGroupComponent,
        FastSplitButtonComponent,
        SplitButtonInteractionsHostComponent,
      ],
    }),
  ],
  args: { orientation: "horizontal", attached: true, ariaLabel: "View range" },
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
    attached: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-button-group [orientation]="orientation" [attached]="attached" [aria-label]="ariaLabelText">
        <fast-button variant="secondary">Day</fast-button>
        <fast-button variant="secondary">Week</fast-button>
        <fast-button variant="secondary">Month</fast-button>
      </fast-button-group>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastButtonGroupComponent>;

/** Buttons joined along the inline axis with collapsed borders and logical start/end corners. */
export const Playground: Story = {};

/** Vertical stack of joined buttons. */
export const Vertical: Story = {
  args: { orientation: "vertical", ariaLabel: "Zoom controls" },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-button-group [orientation]="orientation" [attached]="attached" [aria-label]="ariaLabelText">
        <fast-button variant="secondary">Zoom in</fast-button>
        <fast-button variant="secondary">Reset</fast-button>
        <fast-button variant="secondary">Zoom out</fast-button>
      </fast-button-group>
    `,
  }),
};

/** Detached mode (`attached="false"`) keeps buttons separated inside a single semantic `role="group"`. */
export const Detached: Story = {
  args: { attached: false, ariaLabel: "Document actions" },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-button-group [orientation]="orientation" [attached]="attached" [aria-label]="ariaLabelText">
        <fast-button variant="secondary">Cancel</fast-button>
        <fast-button variant="primary">Save</fast-button>
      </fast-button-group>
    `,
  }),
};

/** `FastSplitButtonComponent`: one primary action joined to a portaled menu of secondary options. */
export const Split: Story = {
  render: () => ({
    props: { saveIcon: Save, downloadIcon: Download, saveItems: SAVE_ITEMS, exportItems: EXPORT_ITEMS },
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-split-button
          variant="primary"
          label="Save"
          [icon]="saveIcon"
          menuLabel="More save options"
          [items]="saveItems"
        />
        <fast-split-button
          variant="secondary"
          label="Export"
          [icon]="downloadIcon"
          menuLabel="More export formats"
          [items]="exportItems"
        />
      </div>
    `,
  }),
};

/** Tab moves cleanly across buttons in the group with unclipped focus rings. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies `FastSplitButtonComponent` runs its main action independently and opens its menu of secondary actions. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-split-button-interactions />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByText("Last: Save")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "More save options" }));
    const menu = await findOpenPopup("menu");
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Save as draft" }));
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await expect(canvas.getByText("Last: Save as draft")).toBeVisible();
  },
};

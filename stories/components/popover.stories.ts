import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Columns3 } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastCheckboxBoxComponent,
  FastPopoverComponent,
  type PopoverPlacement,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const COLUMNS = ["Name", "Owner", "Status", "Created", "Updated", "Size"] as const;

@Component({
  selector: "story-popover-columns",
  imports: [FastButtonComponent, FastCheckboxBoxComponent, FastPopoverComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-popover
      [(open)]="open"
      [placement]="placement()"
      [title]="title()"
      [closeLabel]="closeLabel()"
      [aria-label]="ariaLabel()"
      className="w-56"
    >
      <fast-button slot="trigger" variant="secondary" [icon]="columnsIcon">Columns</fast-button>
      <p class="m-0 px-2 pt-1 pb-2 text-caption text-fg-secondary">Shown columns</p>
      @for (column of columns; track column) {
        <div class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-body-sm text-fg-body hover:bg-subtle">
          <fast-checkbox-box
            [checked]="shown().includes(column)"
            [aria-label]="column"
            (checkedChange)="toggleColumn(column, $event)"
          />
          <span>{{ column }}</span>
        </div>
      }
    </fast-popover>
  `,
})
class StoryPopoverColumnsComponent {
  protected readonly columns = COLUMNS;
  protected readonly columnsIcon = Columns3;
  protected readonly open = signal(false);
  protected readonly shown = signal<readonly string[]>([...COLUMNS]);

  readonly placement = input<PopoverPlacement>("bottom-start");
  readonly title = input<string | undefined>(undefined);
  readonly closeLabel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string>("Choose columns");

  protected toggleColumn(column: string, checked: boolean): void {
    this.shown.update((current) => (checked ? [...current, column] : current.filter((c) => c !== column)));
  }
}

const meta: Meta<FastPopoverComponent> = {
  title: "Components/Popover",
  component: FastPopoverComponent,
  decorators: [
    moduleMetadata({
      imports: [FastButtonComponent, FastCheckboxBoxComponent, FastPopoverComponent, StoryPopoverColumnsComponent],
    }),
  ],
  args: {
    placement: "bottom-start",
    title: undefined,
    closeLabel: undefined,
    ariaLabel: "Choose columns",
  },
  argTypes: {
    placement: {
      control: "select",
      options: [
        "top-start",
        "top-center",
        "top-end",
        "bottom-start",
        "bottom-center",
        "bottom-end",
        "start-center",
        "end-center",
      ],
    },
    title: { control: "text" },
    closeLabel: { control: "text" },
    ariaLabel: { control: "text" },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <story-popover-columns
        [placement]="placement"
        [title]="title"
        [closeLabel]="closeLabel"
        [ariaLabel]="ariaLabel ?? 'Choose columns'"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastPopoverComponent>;

/** Anchored panel toggled by a trigger button, ideal for column choosers, quick filters, and inline forms. */
export const Playground: Story = {};

/** Supply `title` and `closeLabel` to render a header bar with an accessible dismiss button. */
export const WithTitleAndClose: Story = {
  args: {
    title: "Visible columns",
    closeLabel: "Close column chooser",
  },
};

/** Popovers support start, center, and end alignments across top, bottom, and inline edges. */
export const Placements: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3 py-8">
        <fast-popover placement="bottom-start" title="Bottom start">
          <fast-button slot="trigger" variant="secondary">Bottom start</fast-button>
          <p class="m-0 text-caption text-fg-secondary">Aligned to the inline start edge below the trigger.</p>
        </fast-popover>
        <fast-popover placement="bottom-end" title="Bottom end">
          <fast-button slot="trigger" variant="secondary">Bottom end</fast-button>
          <p class="m-0 text-caption text-fg-secondary">Aligned to the inline end edge below the trigger.</p>
        </fast-popover>
        <fast-popover placement="top-start" title="Top start">
          <fast-button slot="trigger" variant="secondary">Top start</fast-button>
          <p class="m-0 text-caption text-fg-secondary">Opens above the trigger when space allows.</p>
        </fast-popover>
      </div>
    `,
  }),
};

/** Enter or Space opens the panel and moves focus into it. Escape, or a click outside, closes it and returns focus to the button. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** A click opens the panel with focus inside it, a checkbox in it works, and Escape closes it with focus back on the button. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Columns" });
    await userEvent.click(trigger);
    const panel = await findOpenPopup("dialog", { name: "Choose columns" });
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));

    const owner = within(panel).getByRole("checkbox", { name: "Owner" });
    await expect(owner).toHaveAttribute("aria-checked", "true");
    await userEvent.click(owner);
    await expect(owner).toHaveAttribute("aria-checked", "false");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

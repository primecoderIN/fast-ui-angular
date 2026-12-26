import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FileText, Settings, Users } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastCommandPaletteComponent,
  type CommandGroup,
  type CommandPaletteLabels,
} from "@primecoderin/fast-ui-angular";
import { findOpenPopup } from "../popup";

const LABELS: CommandPaletteLabels = {
  title: "Command palette",
  placeholder: "Type a command or search",
  noResults: "No results",
};

@Component({
  selector: "sb-command-palette-host",
  imports: [FastButtonComponent, FastCommandPaletteComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-3">
      <fast-button variant="secondary" (clicked)="open.set(true)">Open palette</fast-button>
      <fast-command-palette [(open)]="open" [groups]="resolvedGroups()" [labels]="labels" />
      <code class="text-caption text-fg-secondary">last command: {{ lastCommand() || "none" }}</code>
    </div>
  `,
})
class CommandPaletteStoryHostComponent {
  readonly initialOpen = input<boolean>(false);
  readonly repeated = input<boolean>(false);

  protected readonly labels = LABELS;
  protected readonly open = linkedSignal(() => this.initialOpen());
  protected readonly lastCommand = signal("");

  protected readonly resolvedGroups = computed<readonly CommandGroup[]>(() => {
    if (this.repeated()) {
      return [
        {
          id: "recent",
          label: "Recent",
          items: [{ id: "new order", label: "New order", onSelect: () => this.lastCommand.set("New order") }],
        },
        {
          id: "create",
          label: "Create",
          items: [{ id: "new order", label: "New order", onSelect: () => this.lastCommand.set("New order") }],
        },
      ];
    }
    return [
      {
        id: "create",
        label: "Create",
        items: [
          {
            id: "order",
            label: "New order",
            icon: FileText,
            shortcut: "Ctrl+N",
            onSelect: () => this.lastCommand.set("New order"),
          },
          {
            id: "customer",
            label: "New customer",
            icon: Users,
            onSelect: () => this.lastCommand.set("New customer"),
          },
        ],
      },
      {
        id: "go",
        label: "Go to",
        items: [
          {
            id: "settings",
            label: "Settings",
            icon: Settings,
            keywords: ["preferences", "options"],
            onSelect: () => this.lastCommand.set("Settings"),
          },
          {
            id: "billing",
            label: "Billing",
            disabled: true,
            onSelect: () => this.lastCommand.set("Billing"),
          },
        ],
      },
    ];
  });
}

const meta: Meta<FastCommandPaletteComponent> = {
  title: "Patterns/CommandPalette",
  component: FastCommandPaletteComponent,
  decorators: [moduleMetadata({ imports: [FastCommandPaletteComponent, CommandPaletteStoryHostComponent] })],
  args: {
    open: false,
  },
  render: (args) => ({
    props: args,
    template: `<sb-command-palette-host [initialOpen]="open" />`,
  }),
};

export default meta;
type Story = StoryObj<FastCommandPaletteComponent>;

/** Controlled command palette triggered by a button (or typically a global `Ctrl/Cmd + K` shortcut). */
export const Playground: Story = {};

/** Rendered open so the modal dialog, combobox input, grouped options, and shortcuts can be inspected immediately. */
export const Open: Story = {
  args: { open: true },
  play: async () => {
    const dialog = await findOpenPopup("dialog", { name: "Command palette" });
    await expect(dialog).toBeVisible();
    await expect(screen.getByRole("combobox", { name: "Type a command or search" })).toBeVisible();
    await expect(screen.getAllByRole("option")).toHaveLength(4);
  },
};

/** When nothing matches the query, the listbox hides and a polite `role="status"` message announces `noResults`. */
export const NoResults: Story = {
  args: { open: true },
  play: async () => {
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, "zzzz");
    const status = screen.getByRole("status");
    await expect(status).toHaveTextContent("No results");
    await expect(status.closest("[role=listbox]")).toBeNull();
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(input).not.toHaveAttribute("aria-activedescendant");
  },
};

/** Duplicate command IDs across groups (even IDs containing spaces) receive unique whitespace-free option IDs. */
export const RepeatedCommand: Story = {
  render: () => ({
    template: `<sb-command-palette-host [initialOpen]="true" [repeated]="true" />`,
  }),
  play: async () => {
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());
    const options = screen.getAllByRole("option", { name: /New order/ });
    await expect(options).toHaveLength(2);
    const first = options[0];
    const second = options[1];
    await expect(first?.id).not.toBe(second?.id);
    await expect(first?.id).not.toMatch(/\s/);
    await expect(input).toHaveAttribute("aria-activedescendant", first?.id);

    await userEvent.keyboard("{ArrowDown}");
    await expect(input).toHaveAttribute("aria-activedescendant", second?.id);
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(first).toHaveAttribute("aria-selected", "false");
  },
};

/** Enter opens the palette with focus in the search input; Home/End jump between enabled commands, and Escape restores focus to the trigger. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole("button", { name: "Open palette" });
    await userEvent.tab();
    await expect(opener).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());

    await userEvent.keyboard("{End}");
    await expect(screen.getByRole("option", { name: /Settings/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    await expect(screen.getByRole("option", { name: /New order/ })).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

/** Typing filters by both label and hidden `keywords`, then pressing Enter executes the highlighted command and closes. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open palette" }));
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());

    await userEvent.type(input, "prefer");
    await expect(screen.getAllByRole("option")).toHaveLength(1);
    await expect(screen.getByRole("option", { name: /Settings/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("last command: Settings")).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Arrow keys wrap across enabled commands while skipping disabled items (`Billing`) and keeping `aria-activedescendant` synced. */
export const NavigationInteractions: Story = {
  tags: ["!autodocs"],
  args: { open: true },
  play: async () => {
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());
    await expect(screen.getByRole("option", { name: /New order/ })).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(screen.getByRole("option", { name: /Settings/ })).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowDown}");
    const newOrder = screen.getByRole("option", { name: /New order/ });
    await expect(newOrder).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute("aria-activedescendant", newOrder.id);

    await userEvent.type(input, "zzzz");
    await expect(screen.getByText("No results")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

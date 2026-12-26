import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { AlignLeft, Bold, Italic, Link2, Underline } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import {
  FastToolbarButtonComponent,
  FastToolbarComponent,
  FastToolbarSeparatorComponent,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

@Component({
  selector: "sb-toolbar-demo",
  imports: [FastToolbarComponent, FastToolbarButtonComponent, FastToolbarSeparatorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-2">
      <fast-toolbar [aria-label]="ariaLabel()" [orientation]="orientation()">
        <fast-toolbar-button [icon]="boldIcon" aria-label="Bold" [pressed]="bold()" (clicked)="bold.set(!bold())" />
        <fast-toolbar-button
          [icon]="italicIcon"
          aria-label="Italic"
          [pressed]="italic()"
          (clicked)="italic.set(!italic())"
        />
        <fast-toolbar-button [icon]="underlineIcon" aria-label="Underline" [pressed]="false" [disabled]="true" />
        <fast-toolbar-separator />
        <fast-toolbar-button [icon]="alignLeftIcon" aria-label="Align left" (clicked)="lastAction.set('Align left')" />
        <fast-toolbar-button [icon]="linkIcon" (clicked)="lastAction.set('Link')">Link</fast-toolbar-button>
      </fast-toolbar>
      <code class="text-caption text-fg-secondary">action: {{ lastAction() }}</code>
    </div>
  `,
})
class ToolbarDemo {
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly ariaLabel = input<string>("Text formatting");
  readonly boldIcon = Bold;
  readonly italicIcon = Italic;
  readonly underlineIcon = Underline;
  readonly alignLeftIcon = AlignLeft;
  readonly linkIcon = Link2;
  readonly bold = signal(false);
  readonly italic = signal(false);
  readonly lastAction = signal("none");
}

const meta: Meta<FastToolbarComponent> = {
  title: "Patterns/Toolbar",
  component: FastToolbarComponent,
  decorators: [
    moduleMetadata({
      imports: [FastToolbarComponent, FastToolbarButtonComponent, FastToolbarSeparatorComponent, ToolbarDemo],
    }),
  ],
  args: {
    orientation: "horizontal",
    ariaLabel: "Text formatting",
  },
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
  },
  render: (args) => ({
    props: args,
    template: `<sb-toolbar-demo [orientation]="orientation" [ariaLabel]="ariaLabel ?? 'Text formatting'" />`,
  }),
};

export default meta;
type Story = StoryObj<FastToolbarComponent>;

/** Action bar (`role="toolbar"`) grouping toggle buttons, focusable disabled buttons, separators, and labelled actions. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("toolbar", { name: "Text formatting" })).toBeVisible();
  },
};

/** Vertical toolbar rotates separators horizontally and switches roving arrow navigation to ArrowUp/ArrowDown. */
export const Vertical: Story = {
  render: () => ({
    props: { boldIcon: Bold, italicIcon: Italic, underlineIcon: Underline, alignLeftIcon: AlignLeft },
    template: `
      <fast-toolbar orientation="vertical" aria-label="Vertical formatting">
        <fast-toolbar-button [icon]="boldIcon" [pressed]="true" aria-label="Bold" />
        <fast-toolbar-button [icon]="italicIcon" aria-label="Italic" />
        <fast-toolbar-separator />
        <fast-toolbar-button [icon]="underlineIcon" aria-label="Underline" />
        <fast-toolbar-button [icon]="alignLeftIcon" aria-label="Align left" />
      </fast-toolbar>
    `,
  }),
};

/** Tab enters the toolbar at its active button (one stop in the Tab order); arrow keys, Home, and End move between buttons including disabled ones. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies roving arrow-key navigation across enabled and focusable-disabled (`aria-disabled`) toolbar buttons. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Bold" });
    bold.focus();
    await expect(bold).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: "Underline" })).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: "Align left" })).toHaveFocus();
  },
};

/** Toggle buttons update `aria-pressed`, disabled buttons ignore clicks, and standard action buttons emit `clicked`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Bold" });
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await expect(canvas.getByText("action: Link")).toBeVisible();
  },
};

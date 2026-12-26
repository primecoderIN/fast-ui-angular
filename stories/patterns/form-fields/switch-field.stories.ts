import { signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastSwitchFieldComponent } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const meta: Meta<FastSwitchFieldComponent> = {
  title: "Patterns/Form fields/SwitchField",
  component: FastSwitchFieldComponent,
  decorators: [moduleMetadata({ imports: [FastSwitchFieldComponent] })],
  args: {
    label: "Email notifications",
    checked: true,
    hideLabel: false,
    disabled: false,
    invalid: false,
    checkedChange: fn(),
  },
  render: (args) => {
    const current = signal(args.checked ?? true);
    return {
      props: {
        ...args,
        current,
        onCheckedChange: (next: boolean) => {
          current.set(next);
          args.checkedChange?.(next);
        },
      },
      template: `
        <div class="flex max-w-90 flex-col gap-3">
          <fast-switch-field
            [label]="label ?? 'Email notifications'"
            [hideLabel]="hideLabel ?? false"
            [description]="description"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [successMessage]="successMessage"
            [disabled]="disabled ?? false"
            [invalid]="invalid ?? false"
            [checked]="current()"
            (checkedChange)="onCheckedChange($event)"
          />
          <code class="text-caption text-fg-secondary">checked: {{ current() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FastSwitchFieldComponent>;

/** Controlled toggle switch field with `role="switch"` storing boolean state in an Angular signal. */
export const Playground: Story = {};

/** Adds explanatory `description` text beneath the label and an optional frame `hint`. */
export const WithDescription: Story = {
  args: {
    label: "Auto-save drafts",
    description: "Persist changes every 5 seconds.",
    hint: "Applies across all open browser tabs.",
  },
};

/** `hideLabel` renders only the switch while keeping `label` as its `aria-label` for assistive technology. */
export const LabelHidden: Story = {
  args: { hideLabel: true },
};

/** Disabled switch preserves its visual on/off state while blocking interaction. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Marks the switch invalid with `aria-invalid="true"` and announces `errorMessage` via `role="alert"`. */
export const Invalid: Story = {
  args: {
    label: "Accept marketing emails",
    invalid: true,
    checked: false,
    errorMessage: "Enable to receive release announcements",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Accept marketing emails" });
    await expectFieldError(canvasElement, toggle, "Enable to receive release announcements");
  },
};

/** Tab focuses the switch button and Space or Enter toggles it; clicking the label toggles it too. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="switch"]'),
};

/** Starts checked; clicking turns it off and Space turns it back on, emitting `checkedChange` each time. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { checkedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Email notifications" });
    await expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    await waitFor(async () => {
      await expect(toggle).not.toBeChecked();
      await expect(args.checkedChange).toHaveBeenLastCalledWith(false);
    });
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(toggle).toBeChecked();
      await expect(args.checkedChange).toHaveBeenLastCalledWith(true);
    });
  },
};

import { computed, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Mail, Search } from "lucide";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastInputDirective, FastTextFieldComponent } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const meta: Meta<FastTextFieldComponent> = {
  title: "Patterns/Form fields/TextField",
  component: FastTextFieldComponent,
  decorators: [moduleMetadata({ imports: [FastTextFieldComponent, FastInputDirective] })],
  args: {
    label: "Project name",
    placeholder: "e.g. Website redesign",
    value: "",
    type: "text",
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    readonly: false,
    passwordReveal: false,
    valueChange: fn(),
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    type: { control: "select", options: ["text", "email", "password", "url", "tel", "search"] },
  },
  render: (args) => {
    const current = signal(args.value ?? "");
    return {
      props: {
        ...args,
        current,
        onValueChange: (next: string) => {
          current.set(next);
          args.valueChange?.(next);
        },
      },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-text-field
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [placeholder]="placeholder"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [successMessage]="successMessage"
            [type]="type ?? 'text'"
            [passwordReveal]="passwordReveal ?? false"
            [acceptInput]="acceptInput"
            [inputMode]="inputMode"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [readonly]="readonly ?? false"
            [invalid]="invalid ?? false"
            [leadingIcon]="leadingIcon ?? null"
            [trailingIcon]="trailingIcon ?? null"
            [prefix]="prefix"
            [suffix]="suffix"
            [maxLength]="maxLength"
            [value]="current()"
            (valueChange)="onValueChange($event)"
          />
          <code class="text-caption text-fg-secondary">value: "{{ current() }}"</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FastTextFieldComponent>;

/** Controlled single-line text field holding its value in Angular signal state without a form library. */
export const Playground: Story = {};

/** Hint text below the control gives context and is wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Shown to everyone on the team.", required: true },
};

/** `errorMessage` renders as a `role="alert"` and links to the input via `aria-describedby` and `aria-invalid`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Project name is required" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(
      canvasElement,
      canvas.getByRole("textbox", { name: "Project name" }),
      "Project name is required",
      { required: true },
    );
  },
};

/**
 * `successMessage` displays a green confirmation inside a polite `role="status"` live region and describes
 * the input while there is no error.
 */
export const WithSuccess: Story = {
  args: { label: "Username", value: "jane.doe", successMessage: "This username is available" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Username" })).toHaveAccessibleDescription(
      "This username is available",
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("This username is available");
  },
};

/** Verifies the `role="status"` live region stays mounted while empty so screen readers announce dynamic confirmations. */
export const SuccessRegionInteractions: Story = {
  tags: ["!autodocs"],
  args: { label: "Username", hint: "At least 3 characters.", valueChange: fn() },
  render: (args) => {
    const current = signal("");
    const success = computed(() => (current().length >= 3 ? "This username is available" : undefined));
    return {
      props: {
        ...args,
        current,
        success,
        onValueChange: (next: string) => {
          current.set(next);
          args.valueChange?.(next);
        },
      },
      template: `
        <div class="max-w-115">
          <fast-text-field
            [label]="label"
            [hint]="hint"
            [value]="current()"
            [successMessage]="success()"
            (valueChange)="onValueChange($event)"
          />
        </div>
      `,
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("status");
    await expect(region).toBeEmptyDOMElement();
    const input = canvas.getByRole("textbox", { name: "Username" });
    await userEvent.type(input, "jane");
    await waitFor(async () => {
      await expect(canvas.getByRole("status")).toBe(region);
      await expect(region).toHaveTextContent("This username is available");
      await expect(input).toHaveAccessibleDescription(/This username is available/);
    });
  },
};

/** Small (30px), medium (42px), and large (48px) text field heights. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-115 flex-col gap-4">
        <fast-text-field label="Small" size="small" placeholder="Compact filter" />
        <fast-text-field label="Medium" size="medium" placeholder="Default field" />
        <fast-text-field label="Large" size="large" placeholder="Prominent entry" />
      </div>
    `,
  }),
};

/** Leading/trailing Lucide icons and static prefix/suffix text share the same bordered input shell. */
export const WithContent: Story = {
  render: () => ({
    props: { searchIcon: Search, mailIcon: Mail },
    template: `
      <div class="flex max-w-115 flex-col gap-4">
        <fast-text-field label="Search projects" [leadingIcon]="searchIcon" placeholder="Filter by keyword" />
        <fast-text-field label="Work email" type="email" [trailingIcon]="mailIcon" placeholder="you@company.com" />
        <fast-text-field label="Subdomain" prefix="https://" suffix=".fastui.dev" placeholder="acme" />
      </div>
    `,
  }),
};

/** `type="password"` with `passwordReveal` adds an accessible eye toggle button that flips input visibility. */
export const Password: Story = {
  args: {
    label: "Password",
    type: "password",
    passwordReveal: true,
    value: "s3cret-pass",
    placeholder: "Enter password",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: "Show password" });
    const input = canvasElement.querySelector<HTMLInputElement>("input");
    await expect(input).toHaveAttribute("type", "password");
    await userEvent.click(toggle);
    await waitFor(async () => {
      await expect(input).toHaveAttribute("type", "text");
      await expect(canvas.getByRole("button", { name: "Hide password" })).toBeVisible();
    });
  },
};

/** Horizontal orientation aligns the label beside the input for dense settings forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Visible across the workspace." },
};

/** Disabled text field cannot be focused or edited. */
export const Disabled: Story = {
  args: { disabled: true, value: "Website redesign" },
};

/** `readonly` keeps the text focusable and copyable on a muted background while ignoring edits. */
export const ReadOnly: Story = {
  args: { readonly: true, value: "Website redesign", valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Project name" });
    await expect(input).toHaveAttribute("readonly");
    await userEvent.type(input, " v2");
    await expect(input).toHaveValue("Website redesign");
    await expect(args.valueChange).not.toHaveBeenCalled();
  },
};

/** Attribute directive `input[fastInput], textarea[fastInput]` styles native form elements with zero wrapper DOM. */
export const NativeInputDirective: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-115 flex-col gap-3">
        <input fastInput size="small" placeholder="Compact native input" aria-label="Compact input" />
        <input fastInput placeholder="Medium native input" aria-label="Medium input" />
        <input fastInput invalid placeholder="Invalid native input" aria-label="Invalid input" />
        <textarea fastInput placeholder="Native textarea with fastInput" aria-label="Notes"></textarea>
      </div>
    `,
  }),
};

/** Tab focuses the input and highlights the full field box; label, hint, and errors are programmatically tied. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Verifies each keystroke updates the controlled signal value and emits `valueChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Project name" });
    await userEvent.type(input, "Website");
    await waitFor(async () => {
      await expect(input).toHaveValue("Website");
      await expect(args.valueChange).toHaveBeenLastCalledWith("Website");
      await expect(canvas.getByText('value: "Website"')).toBeVisible();
    });
  },
};

/** `acceptInput` filters keystrokes before state updates: digits pass through while letters are rejected. */
export const FilteredInputInteractions: Story = {
  tags: ["!autodocs"],
  args: {
    label: "Budget",
    placeholder: undefined,
    inputMode: "numeric",
    acceptInput: (value: string) => /^\d*$/.test(value),
    valueChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Budget" }), "12a5");
    await waitFor(async () => {
      await expect(canvas.getByText('value: "125"')).toBeVisible();
      await expect(args.valueChange).not.toHaveBeenCalledWith("12a");
    });
  },
};

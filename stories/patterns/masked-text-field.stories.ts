import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastMaskedTextFieldComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-masked-reference-code-demo",
  imports: [FastMaskedTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-95 flex-col gap-2">
      <fast-masked-text-field
        label="Reference code"
        mask="aa-9999"
        valueMode="unmasked"
        hint="Two letters followed by four digits."
        [value]="raw()"
        (valueChange)="raw.set($event)"
      />
      <code class="text-caption text-fg-secondary">unmasked: {{ raw() }}</code>
    </div>
  `,
})
class MaskedReferenceCodeDemo {
  readonly raw = signal("AB4299");
}

@Component({
  selector: "sb-masked-interactions-demo",
  imports: [FastMaskedTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-95 flex-col gap-2">
      <fast-masked-text-field
        label="Sort code"
        mask="99-99-99"
        [value]="value()"
        (valueChange)="value.set($event)"
        (completed)="completed.set($event)"
      />
      <span class="text-caption text-fg-secondary">Completed: {{ completed() || "no" }}</span>
    </div>
  `,
})
class MaskedInteractionsDemo {
  readonly value = signal("");
  readonly completed = signal("");
}

const meta: Meta<FastMaskedTextFieldComponent> = {
  title: "Patterns/MaskedTextField",
  component: FastMaskedTextFieldComponent,
  decorators: [moduleMetadata({ imports: [FastMaskedTextFieldComponent] })],
  args: {
    label: "Card number",
    mask: "9999 9999 9999 9999",
    value: "",
    placeholderChar: "_",
    valueMode: "masked",
    size: "medium",
    orientation: "vertical",
    invalid: false,
    required: false,
    disabled: false,
    readonly: false,
  },
  argTypes: {
    valueMode: { control: "select", options: ["masked", "unmasked"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-95">
        <fast-masked-text-field
          [label]="label"
          [mask]="mask"
          [(value)]="value"
          [placeholder]="placeholder"
          [placeholderChar]="placeholderChar"
          [valueMode]="valueMode"
          [hint]="hint"
          [errorMessage]="errorMessage"
          [successMessage]="successMessage"
          [size]="size"
          [orientation]="orientation"
          [invalid]="invalid"
          [required]="required"
          [disabled]="disabled"
          [readonly]="readonly"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMaskedTextFieldComponent>;

/** Formats digits into card-number blocks automatically using the pattern mask (`9` digit, `a` letter, `*` alphanumeric). */
export const Playground: Story = {};

/** Alphanumeric pattern (e.g. a reference code) with `valueMode="unmasked"` so the bound model holds raw slot characters. */
export const ReferenceCode: Story = {
  decorators: [moduleMetadata({ imports: [MaskedReferenceCodeDemo] })],
  render: () => ({ template: `<sb-masked-reference-code-demo />` }),
};

/** Small, medium, and large field sizes aligned with the rest of the form field system. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-95 flex-col gap-4">
        <fast-masked-text-field label="Small" size="small" mask="99/99/9999" value="12/04/2026" />
        <fast-masked-text-field label="Medium" size="medium" mask="99/99/9999" value="12/04/2026" />
        <fast-masked-text-field label="Large" size="large" mask="99/99/9999" value="12/04/2026" />
      </div>
    `,
  }),
};

/** Validation success state showing a confirmation message and trailing check icon. */
export const WithSuccess: Story = {
  args: {
    value: "4242 4242 4242 4242",
    successMessage: "Card number verified",
  },
};

/** Invalid state with an accessible error message linked via `aria-describedby`. */
export const Invalid: Story = {
  args: {
    value: "4111 22",
    errorMessage: "Enter all 16 digits of the card number",
  },
};

/** Disabled, read-only, and horizontal label layout states. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-md flex-col gap-4">
        <fast-masked-text-field label="Disabled" mask="9999 9999 9999 9999" value="4242 4242 4242 4242" [disabled]="true" />
        <fast-masked-text-field label="Read-only" mask="99-99-99" value="12-34-56" [readonly]="true" />
        <fast-masked-text-field label="Sort code" mask="99-99-99" value="20-45-18" orientation="horizontal" />
      </div>
    `,
  }),
};

/** Tab focuses the masked input; typed characters are filtered against slot rules and separators insert automatically. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Verifies typing filters non-digits, inserts separators, handles Backspace cleanly, and emits `completed`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MaskedInteractionsDemo] })],
  render: () => ({ template: `<sb-masked-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Sort code" });
    await userEvent.type(input, "12ab3456");
    await expect(input).toHaveValue("12-34-56");
    await expect(canvas.getByText("Completed: 12-34-56")).toBeVisible();

    await userEvent.keyboard("{Backspace}{Backspace}");
    await expect(input).toHaveValue("12-34");
  },
};

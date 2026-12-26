import { signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastPhoneFieldComponent, type PhoneCountry } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const COUNTRIES: readonly PhoneCountry[] = [
  { code: "US", dialCode: "+1", label: "United States", searchText: "usa america" },
  { code: "CA", dialCode: "+1", label: "Canada" },
  { code: "GB", dialCode: "+44", label: "United Kingdom", searchText: "uk britain" },
  { code: "DE", dialCode: "+49", label: "Germany", searchText: "deutschland" },
];

const meta: Meta<FastPhoneFieldComponent> = {
  title: "Patterns/Form fields/PhoneField",
  component: FastPhoneFieldComponent,
  decorators: [moduleMetadata({ imports: [FastPhoneFieldComponent] })],
  args: {
    label: "Phone",
    countries: COUNTRIES,
    defaultCountry: "+1",
    labels: {
      countryCode: "Country calling code",
      phoneNumber: "Phone number",
      noMatches: "No country matches",
    },
    placeholder: "2025550123",
    value: "",
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    valueChange: fn(),
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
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
        <div class="flex max-w-115 flex-col gap-3 pb-60">
          <fast-phone-field
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [placeholder]="placeholder"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [successMessage]="successMessage"
            [countries]="countries ?? []"
            [defaultCountry]="defaultCountry ?? '+1'"
            [labels]="labels ?? { countryCode: 'Country calling code', phoneNumber: 'Phone number' }"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [invalid]="invalid ?? false"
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
type Story = StoryObj<FastPhoneFieldComponent>;

/** Stores the number in E.164 format: calling code plus national digits (e.g. `"+12025550123"`). */
export const Playground: Story = {
  args: { value: "+12025550123" },
};

/** Contextual hint below the phone input wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Used for two-factor verification.", required: true },
};

/** `errorMessage` describes the digits input and announces via `role="alert"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Enter a phone number" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(
      canvasElement,
      canvas.getByRole("textbox", { name: "Phone number" }),
      "Enter a phone number",
      { required: true },
    );
  },
};

/** Small (30px), medium (42px), and large (48px) phone field heights. */
export const Sizes: Story = {
  render: () => ({
    props: { countries: COUNTRIES },
    template: `
      <div class="flex max-w-115 flex-col gap-4 pb-20">
        <fast-phone-field label="Small" size="small" [countries]="countries" value="+12025550123" />
        <fast-phone-field label="Medium" size="medium" [countries]="countries" value="+442071234567" />
        <fast-phone-field label="Large" size="large" [countries]="countries" value="+493012345678" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the country picker and digits box. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", value: "+12025550123" },
};

/** Disabled phone field blocks both country selection and digit editing. */
export const Disabled: Story = {
  args: { disabled: true, value: "+442071234567" },
};

/** Tab reaches the country calling-code button first, then the national digits input. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="tel"]'),
};

/** Typed digits join the calling code while letters are dropped; picking another country updates the E.164 prefix. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const number = canvas.getByRole("textbox", { name: "Phone number" });
    await userEvent.type(number, "20a2555");
    await waitFor(async () => {
      await expect(number).toHaveValue("202555");
      await expect(args.valueChange).toHaveBeenLastCalledWith("+1202555");
    });

    await userEvent.click(canvas.getByRole("button", { name: /Country calling code/ }));
    const list = await findOpenPopup("listbox");
    await userEvent.click(within(list).getByRole("option", { name: /United Kingdom/ }));
    await waitFor(async () => {
      await expect(args.valueChange).toHaveBeenLastCalledWith("+44202555");
      await expect(canvas.getByText('value: "+44202555"')).toBeVisible();
    });
  },
};

/** Clearing digits preserves the chosen calling code instead of resetting to `defaultCountry`. */
export const ClearKeepsCodeInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "+442071234567", valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const number = canvas.getByRole("textbox", { name: "Phone number" });
    const countryBtn = canvas.getByRole("button", { name: /Country calling code/ });
    await userEvent.clear(number);
    await waitFor(async () => {
      await expect(args.valueChange).toHaveBeenLastCalledWith("");
      await expect(countryBtn).toHaveTextContent("+44");
    });
    await userEvent.type(number, "7700900123");
    await waitFor(async () => {
      await expect(args.valueChange).toHaveBeenLastCalledWith("+447700900123");
    });
  },
};

/** Pasting a full international number switches the country code; pasting plain digits joins the active code. */
export const PasteInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "+1202", valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const number = canvas.getByRole("textbox", { name: "Phone number" });
    const countryBtn = canvas.getByRole("button", { name: /Country calling code/ });
    await userEvent.click(number);
    await userEvent.paste("+44 7700 900123");
    await waitFor(async () => {
      await expect(args.valueChange).toHaveBeenLastCalledWith("+447700900123");
      await expect(countryBtn).toHaveTextContent("+44");
      await expect(number).toHaveValue("7700900123");
    });

    await userEvent.clear(number);
    await userEvent.paste("030 1234 5678");
    await waitFor(async () => {
      await expect(args.valueChange).toHaveBeenLastCalledWith("+4403012345678");
    });
  },
};

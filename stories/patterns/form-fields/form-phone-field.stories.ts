import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { FieldOrientation, FieldSize, PhoneCountry, PhoneFieldLabels } from "@primecoderin/fast-ui-angular";
import { FastFormPhoneFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const COUNTRIES: readonly PhoneCountry[] = [
  { code: "US", dialCode: "+1", label: "United States", searchText: "usa america" },
  { code: "CA", dialCode: "+1", label: "Canada" },
  { code: "GB", dialCode: "+44", label: "United Kingdom", searchText: "uk britain" },
  { code: "DE", dialCode: "+49", label: "Germany", searchText: "deutschland" },
  { code: "FR", dialCode: "+33", label: "France" },
  { code: "AU", dialCode: "+61", label: "Australia" },
];

const PHONE_LABELS: PhoneFieldLabels = {
  countryCode: "Country calling code",
  phoneNumber: "Phone number",
  noMatches: "No country matches",
};

@Component({
  selector: "sb-form-phone-host",
  imports: [ReactiveFormsModule, FastFormPhoneFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3 pb-60">
      <fast-form-phone-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [placeholder]="placeholder()"
        [countries]="countries()"
        [defaultCountry]="defaultCountry()"
        [labels]="labels()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: "{{ currentValue() }}"</code>
    </div>
  `,
})
class FormPhoneHostComponent {
  readonly label = input<string | undefined>("Phone");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("2025550123");
  readonly countries = input<readonly PhoneCountry[]>(COUNTRIES);
  readonly defaultCountry = input<string>("+1");
  readonly labels = input<PhoneFieldLabels>(PHONE_LABELS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl("+12025550123", { nonNullable: true });
  protected readonly currentValue = signal(this.control.value);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next));
    destroyRef.onDestroy(() => sub.unsubscribe());

    effect(() => {
      const err = this.errorMessage();
      if (err) {
        this.control.markAsTouched();
        this.control.setErrors({ story: err });
      } else {
        this.control.setErrors(null);
      }
    });
  }
}

@Component({
  selector: "sb-form-phone-sizes",
  imports: [ReactiveFormsModule, FastFormPhoneFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4 pb-60">
      <fast-form-phone-field label="Small" size="small" [countries]="countries" [control]="smallControl" />
      <fast-form-phone-field label="Medium" size="medium" [countries]="countries" [control]="mediumControl" />
      <fast-form-phone-field label="Large" size="large" [countries]="countries" [control]="largeControl" />
    </div>
  `,
})
class FormPhoneSizesComponent {
  readonly countries = COUNTRIES;
  readonly smallControl = new FormControl("+12025550123", { nonNullable: true });
  readonly mediumControl = new FormControl("+447700900123", { nonNullable: true });
  readonly largeControl = new FormControl("+4930123456", { nonNullable: true });
}

const meta: Meta<FastFormPhoneFieldComponent> = {
  title: "Patterns/Form fields/FormPhoneField",
  component: FastFormPhoneFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormPhoneFieldComponent, FormPhoneHostComponent, FormPhoneSizesComponent],
    }),
  ],
  args: {
    label: "Phone",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    placeholder: "2025550123",
    countries: COUNTRIES,
    defaultCountry: "+1",
    labels: PHONE_LABELS,
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-phone-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [placeholder]="placeholder"
        [countries]="countries"
        [defaultCountry]="defaultCountry"
        [labels]="labels"
        [size]="size"
        [orientation]="orientation"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormPhoneFieldComponent>;

/**
 * Stores one E.164 string (`"+12025550123"`). The calling-code popover searches countries by name, ISO code,
 * dial code, or `searchText` (`"usa"`, `"uk"`). The box stays left to right even in RTL layouts.
 */
export const Playground: Story = {};

/** Helper copy shown beneath the phone field. */
export const WithHint: Story = {
  args: { hint: "Used only for two-factor recovery alerts.", required: true },
};

/** The error message describes the phone input, announces as an alert, and marks `aria-required="true"`. */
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

/** Green confirmation message shown when the phone number has been verified. */
export const WithSuccess: Story = {
  args: { successMessage: "Phone number verified" },
};

/** Small (32px), medium (42px, default), and large (46px) phone fields. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-phone-sizes />` }),
};

/** Places the label in a side column beside the phone field for long forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Include your country calling code." },
};

/** Disabled state locks both the country selector button and the digits input. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Enter or Space on the calling-code button opens the searchable country dialog; Escape closes and restores focus; Tab moves directly to the digits input. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Choosing a new country preserves the digits, non-digit input is stripped, and the bound E.164 value stays in sync. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Country calling code/ }));
    const dialog = await findOpenPopup("dialog", { name: "Country calling code" });
    const search = within(dialog).getByRole("textbox", { name: "Country calling code" });
    await userEvent.type(search, "germ");
    await userEvent.click(within(dialog).getByRole("option", { name: /Germany/ }));
    await expect(canvas.getByText('value: "+492025550123"')).toBeVisible();

    const number = canvas.getByRole("textbox", { name: "Phone number" });
    await userEvent.clear(number);
    await expect(canvas.getByText('value: ""')).toBeVisible();
    await userEvent.type(number, "30-123 456");
    await expect(number).toHaveValue("30123456");
    await expect(canvas.getByText('value: "+4930123456"')).toBeVisible();
  },
};

/** Country search matches country names, `searchText` aliases (`"uk"`), dial codes with or without `+`, and shows the empty label when nothing matches. */
export const SearchInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Country calling code/ }));
    const dialog = await findOpenPopup("dialog", { name: "Country calling code" });
    const search = within(dialog).getByRole("textbox", { name: "Country calling code" });

    await userEvent.type(search, "uk");
    await expect(within(dialog).getAllByRole("option")).toHaveLength(1);
    await expect(within(dialog).getByRole("option", { name: /United Kingdom/ })).toBeVisible();

    await userEvent.clear(search);
    await userEvent.type(search, "+4");
    await expect(within(dialog).getAllByRole("option")).toHaveLength(2);

    await userEvent.clear(search);
    await userEvent.type(search, "33");
    await expect(within(dialog).getByRole("option", { name: /France/ })).toBeVisible();

    await userEvent.clear(search);
    await userEvent.type(search, "zz");
    await waitFor(() => expect(within(dialog).getByText("No country matches")).toBeVisible());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country calling code" })).not.toBeInTheDocument());
    await expect(canvas.getByText('value: "+12025550123"')).toBeVisible();
  },
};

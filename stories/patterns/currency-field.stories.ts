import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastCurrencyFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCurrencyFieldComponent> = {
  title: "Patterns/CurrencyField",
  component: FastCurrencyFieldComponent,
  decorators: [moduleMetadata({ imports: [FastCurrencyFieldComponent] })],
  args: {
    value: 1250.5,
    currency: "USD",
    locale: "en-US",
    precision: 2,
    label: "Monthly budget",
    hint: "Formatted using Intl.NumberFormat on blur.",
    required: false,
    disabled: false,
    readonly: false,
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-sm">
        <fast-currency-field
          [(value)]="value"
          [currency]="currency"
          [locale]="locale"
          [precision]="precision"
          [label]="label"
          [hint]="hint"
          [required]="required"
          [disabled]="disabled"
          [readonly]="readonly"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCurrencyFieldComponent>;

/** Locale-formatted currency input with clean numeric model binding. */
export const Playground: Story = {};

/** EUR formatting using German locale. */
export const EuroLocale: Story = {
  args: { currency: "EUR", locale: "de-DE", value: 4999.95, label: "Invoice total" },
};

/** Editing switches to raw digits and blur formats to locale precision. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { value: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Monthly budget");
    await userEvent.click(input);
    await userEvent.type(input, "2450.5");
    await userEvent.tab();
    await expect(input).toHaveValue("2,450.50");
  },
};

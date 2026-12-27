import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFormCurrencyFieldComponent, FastFormPasswordFieldComponent } from "@primecoderin/fast-ui-angular/forms";

const meta: Meta<FastFormPasswordFieldComponent> = {
  title: "Patterns/FormEnterpriseFields",
  component: FastFormPasswordFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormPasswordFieldComponent, FastFormCurrencyFieldComponent],
    }),
  ],
  render: () => ({
    props: {
      passwordControl: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
      amountControl: new FormControl<number | null>(1999.99, { validators: [Validators.required] }),
    },
    template: `
      <div class="flex max-w-sm flex-col gap-5">
        <fast-form-password-field
          [control]="passwordControl"
          label="Account password"
          placeholder="Create password"
          required
        />
        <fast-form-currency-field
          [control]="amountControl"
          currency="USD"
          label="Annual spend limit"
          required
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormPasswordFieldComponent>;

/** Reactive Forms & CVA wrappers for `PasswordField` and `CurrencyField`. */
export const Playground: Story = {};

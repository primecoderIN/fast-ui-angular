import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastPasswordFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastPasswordFieldComponent> = {
  title: "Patterns/PasswordField",
  component: FastPasswordFieldComponent,
  decorators: [moduleMetadata({ imports: [FastPasswordFieldComponent] })],
  args: {
    value: "",
    label: "New password",
    placeholder: "Enter a strong password",
    hint: "Must meet all four security requirements.",
    showStrength: true,
    showRules: true,
    required: true,
    disabled: false,
    readonly: false,
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-sm">
        <fast-password-field
          [(value)]="value"
          [label]="label"
          [placeholder]="placeholder"
          [hint]="hint"
          [showStrength]="showStrength"
          [showRules]="showRules"
          [required]="required"
          [disabled]="disabled"
          [readonly]="readonly"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastPasswordFieldComponent>;

/** Password field with visibility toggle, 4-segment strength meter, and policy checklist. */
export const Playground: Story = {};

/** Typing a strong password updates all four policy checks and shows Strong strength. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(/New password/);
    await userEvent.type(input, "FastUi#2026");
    await expect(canvas.getByText("Strong")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(input).toHaveAttribute("type", "text");
  },
};

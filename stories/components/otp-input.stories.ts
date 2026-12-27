import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastOtpInputComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const getDigitLabel = (position: number, total: number) => `Digit ${position} of ${total}`;

const meta: Meta<FastOtpInputComponent> = {
  title: "Components/OtpInput",
  component: FastOtpInputComponent,
  decorators: [moduleMetadata({ imports: [FastOtpInputComponent] })],
  args: {
    value: "",
    length: 6,
    masked: false,
    readonly: false,
    disabled: false,
    invalid: false,
    ariaLabel: "Verification code",
    getDigitLabel,
  },
  argTypes: {
    length: { control: { type: "number", min: 2, max: 10 } },
    masked: { control: "boolean" },
    readonly: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-otp-input
        [(value)]="value"
        [length]="length"
        [masked]="masked"
        [readonly]="readonly"
        [disabled]="disabled"
        [invalid]="invalid"
        [aria-label]="ariaLabelText"
        [getDigitLabel]="getDigitLabel"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastOtpInputComponent>;

/** One digit per box, for a code sent to the user. Moves on as they type; a pasted code fills every box. */
export const Playground: Story = {};

/** Empty, partly filled, rejected (`invalid`), masked, read only while a check is under way, and disabled. */
export const States: Story = {
  render: () => ({
    props: {
      emptyLabel: (p: number, t: number) => `Empty ${p}/${t}`,
      partlyLabel: (p: number, t: number) => `Partly ${p}/${t}`,
      rejectedLabel: (p: number, t: number) => `Rejected ${p}/${t}`,
      maskedLabel: (p: number, t: number) => `Masked ${p}/${t}`,
      readOnlyLabel: (p: number, t: number) => `Read only ${p}/${t}`,
      disabledLabel: (p: number, t: number) => `Disabled ${p}/${t}`,
    },
    template: `
      <div class="flex flex-col gap-4">
        <fast-otp-input value="" aria-label="Empty" [getDigitLabel]="emptyLabel" />
        <fast-otp-input value="4821" aria-label="Partly filled" [getDigitLabel]="partlyLabel" />
        <fast-otp-input value="482193" [invalid]="true" aria-label="Rejected" [getDigitLabel]="rejectedLabel" />
        <fast-otp-input value="482193" [masked]="true" aria-label="Masked" [getDigitLabel]="maskedLabel" />
        <fast-otp-input value="482193" [readonly]="true" aria-label="Read only" [getDigitLabel]="readOnlyLabel" />
        <fast-otp-input value="482193" [disabled]="true" aria-label="Disabled" [getDigitLabel]="disabledLabel" />
      </div>
    `,
  }),
};

/** A shorter code: `length` sets the number of boxes. */
export const FourDigits: Story = {
  args: { length: 4, value: "" },
};

/** Hides entered digits with `type="password"` for sensitive passcodes or PINs. */
export const Masked: Story = {
  args: { value: "482193", masked: true },
};

/**
 * Tab moves to the first box, and on to the next box and out of the input. Typing a digit moves on, Backspace in
 * an empty box clears the one before and moves to it, and the left and right arrow keys move between boxes, left to
 * right in every language.
 */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Typing fills the boxes in turn, Backspace steps back, a paste fills them all, and anything but a digit is ignored. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Verification code" });
    await expect(group).toBeVisible();

    const first = canvas.getByRole("textbox", { name: "Digit 1 of 6" });
    await userEvent.click(first);
    await userEvent.keyboard("12a3");
    await expect(first).toHaveValue("1");
    await expect(canvas.getByRole("textbox", { name: "Digit 2 of 6" })).toHaveValue("2");
    await expect(canvas.getByRole("textbox", { name: "Digit 3 of 6" })).toHaveValue("3");
    await expect(canvas.getByRole("textbox", { name: "Digit 4 of 6" })).toHaveFocus();

    // Backspace on the empty fourth box clears the third and moves to it.
    await userEvent.keyboard("{Backspace}");
    await expect(canvas.getByRole("textbox", { name: "Digit 3 of 6" })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: "Digit 3 of 6" })).toHaveFocus();

    // The arrow keys move between boxes.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("textbox", { name: "Digit 2 of 6" })).toHaveFocus();

    // A pasted code replaces what is there from the focused box and ignores non-digits.
    await userEvent.click(first);
    await userEvent.paste("98-76-54");
    await expect(first).toHaveValue("9");
    await expect(canvas.getByRole("textbox", { name: "Digit 6 of 6" })).toHaveValue("4");
  },
};

/** A paste starting in a later box adds to the digits before it; copy takes the whole code and cut empties the boxes. */
export const Clipboard: Story = {
  tags: ["!autodocs"],
  args: { value: "12" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Pasting into the third box continues the code from there.
    await userEvent.click(canvas.getByRole("textbox", { name: "Digit 3 of 6" }));
    await userEvent.paste("345");
    await expect(canvas.getByRole("textbox", { name: "Digit 5 of 6" })).toHaveValue("5");

    // Copying from any box puts the whole code on the clipboard.
    const second = canvas.getByRole("textbox", { name: "Digit 2 of 6" });
    await userEvent.click(second);
    const copied = new DataTransfer();
    second.dispatchEvent(new ClipboardEvent("copy", { clipboardData: copied, bubbles: true, cancelable: true }));
    await expect(copied.getData("text/plain")).toBe("12345");

    // Cutting does the same and empties the boxes, with the cursor back in the first.
    const cut = new DataTransfer();
    second.dispatchEvent(new ClipboardEvent("cut", { clipboardData: cut, bubbles: true, cancelable: true }));
    await expect(cut.getData("text/plain")).toBe("12345");
    const first = canvas.getByRole("textbox", { name: "Digit 1 of 6" });
    await waitFor(() => expect(first).toHaveValue(""));
    await expect(first).toHaveFocus();

    // What was cut can be pasted back.
    await userEvent.paste(cut);
    await waitFor(() => expect(canvas.getByRole("textbox", { name: "Digit 5 of 6" })).toHaveValue("5"));
  },
};

/** A read only code cannot be pasted over, and a disabled one takes no clipboard at all. */
export const ReadOnlyIgnoresPaste: Story = {
  tags: ["!autodocs"],
  args: { value: "482193", readonly: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("textbox", { name: "Digit 1 of 6" }));
    await userEvent.paste("111111");
    await expect(canvas.getByRole("textbox", { name: "Digit 1 of 6" })).toHaveValue("4");
  },
};

/** A read only code cannot be typed over or deleted: Backspace changes nothing while the arrow keys still move. */
export const ReadOnlyKeyboard: Story = {
  tags: ["!autodocs"],
  args: { value: "4821", readonly: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fifth = canvas.getByRole("textbox", { name: "Digit 5 of 6" });
    await userEvent.click(fifth);
    await userEvent.keyboard("{Backspace}");
    await expect(fifth).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    const fourth = canvas.getByRole("textbox", { name: "Digit 4 of 6" });
    await expect(fourth).toHaveFocus();
    await userEvent.keyboard("{Backspace}7");
    await expect(fourth).toHaveValue("1");
  },
};

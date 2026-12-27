import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, within } from "storybook/test";
import { FastCheckboxBoxComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastCheckboxBoxComponent> = {
  title: "Components/CheckboxBox",
  component: FastCheckboxBoxComponent,
  decorators: [moduleMetadata({ imports: [FastCheckboxBoxComponent] })],
  args: {
    checked: false,
    indeterminate: false,
    size: "medium",
    disabled: false,
    invalid: false,
    ariaLabel: "Select row",
  },
  argTypes: {
    size: { control: "select", options: ["medium", "large"] },
    checked: { control: "boolean" },
    indeterminate: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-checkbox-box
        [checked]="checked"
        [indeterminate]="indeterminate"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCheckboxBoxComponent>;

/** The square alone, for table selection. In a form, use `FastCheckboxFieldComponent`, which adds the label. */
export const Playground: Story = {};

/** Unchecked, checked, mixed (`indeterminate`), invalid, and disabled states at 17px (`medium`) and 20px (`large`). */
export const States: Story = {
  render: () => ({
    props: { sizes: ["medium", "large"] as const },
    template: `
      <div class="flex flex-col gap-3">
        @for (size of sizes; track size) {
          <div class="flex items-center gap-4">
            <fast-checkbox-box [size]="size" [checked]="false" aria-label="Unchecked" />
            <fast-checkbox-box [size]="size" [checked]="true" aria-label="Checked" />
            <fast-checkbox-box [size]="size" [checked]="false" [indeterminate]="true" aria-label="Some selected" />
            <fast-checkbox-box [size]="size" [checked]="false" [invalid]="true" aria-label="Invalid" />
            <fast-checkbox-box [size]="size" [checked]="false" [disabled]="true" aria-label="Disabled" />
            <fast-checkbox-box [size]="size" [checked]="true" [disabled]="true" aria-label="Checked, disabled" />
          </div>
        }
      </div>
    `,
  }),
};

/** Tab moves to the box and Space toggles it. Give a box with no visible label an `aria-label`. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

const onCheckedChange = fn().mockName("checkedChange");

/** A click checks the box and Space unchecks it; each change emits `checkedChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: { onCheckedChange },
    template: `<fast-checkbox-box [checked]="false" (checkedChange)="onCheckedChange($event)" aria-label="Select row" />`,
  }),
  play: async ({ canvasElement }) => {
    onCheckedChange.mockClear();
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Select row" });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(" ");
    await expect(box).not.toBeChecked();
    await expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  },
};

/** A mixed box (`indeterminate`) reads as partly checked; an invalid box sets `aria-invalid`; a disabled box ignores clicks. */
export const StateInteractions: Story = {
  ...States,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [mixed] = canvas.getAllByRole("checkbox", { name: "Some selected" });
    await expect(mixed).toHaveAttribute("aria-checked", "mixed");
    await expect(mixed).toBePartiallyChecked();

    const [invalidBox] = canvas.getAllByRole("checkbox", { name: "Invalid" });
    await expect(invalidBox).toHaveAttribute("aria-invalid", "true");

    const [disabled] = canvas.getAllByRole("checkbox", { name: "Disabled" });
    await expect(disabled).toBeDisabled();
    if (disabled) await userEvent.click(disabled);
    await expect(disabled).not.toBeChecked();
  },
};

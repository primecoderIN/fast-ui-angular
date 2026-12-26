import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Hash } from "lucide";
import { expect, within } from "storybook/test";
import { FastFieldFrameComponent, FastIconComponent, fieldControl, fieldInput } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

let frameStoryUid = 0;

const buildFrameProps = (args: Partial<Record<string, unknown>>) => {
  const uid = ++frameStoryUid;
  const controlId = `ff-demo-${uid}`;
  const errorId = `ff-demo-err-${uid}`;
  const hintId = `ff-demo-hint-${uid}`;
  const successId = `ff-demo-ok-${uid}`;
  const errorMessage = (args["errorMessage"] as string | undefined) || undefined;
  const successMessage = (args["successMessage"] as string | undefined) || undefined;
  const hint = (args["hint"] as string | undefined) || undefined;
  const invalid = Boolean(args["invalid"]) || Boolean(errorMessage);
  const size = (args["size"] as "small" | "medium" | "large" | undefined) ?? "medium";
  const describedByIds: string[] = [];
  if (errorMessage) describedByIds.push(errorId);
  else if (successMessage) describedByIds.push(successId);
  if (hint) describedByIds.push(hintId);

  return {
    ...args,
    hashIcon: Hash,
    controlId,
    errorId: errorMessage ? errorId : undefined,
    hintId: hint ? hintId : undefined,
    successId: !errorMessage && successMessage ? successId : undefined,
    describedBy: describedByIds.length > 0 ? describedByIds.join(" ") : null,
    isInvalid: invalid,
    controlClass: fieldControl({ size }),
    inputClass: fieldInput,
  };
};

const meta: Meta<FastFieldFrameComponent> = {
  title: "Patterns/Form fields/FieldFrame",
  component: FastFieldFrameComponent,
  decorators: [moduleMetadata({ imports: [FastFieldFrameComponent, FastIconComponent] })],
  args: {
    label: "Invite code",
    hint: "From your invitation email.",
    required: true,
    invalid: false,
    disabled: false,
    touched: false,
    dirty: false,
    hideLabel: false,
    size: "medium",
    orientation: "vertical",
    errorMessage: undefined,
    successMessage: undefined,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
  },
  render: (args) => ({
    props: buildFrameProps(args as Partial<Record<string, unknown>>),
    template: `
      <div class="max-w-115">
        <fast-field-frame
          [label]="label"
          [hideLabel]="hideLabel ?? false"
          [hint]="hint"
          [errorMessage]="errorMessage"
          [successMessage]="successMessage"
          [invalid]="isInvalid"
          [required]="required ?? false"
          [disabled]="disabled ?? false"
          [touched]="touched ?? false"
          [dirty]="dirty ?? false"
          [size]="size ?? 'medium'"
          [orientation]="orientation ?? 'vertical'"
          [controlId]="controlId"
          [hintId]="hintId"
          [errorId]="errorId"
          [successId]="successId"
        >
          <div
            [attr.class]="controlClass"
            [attr.data-invalid]="isInvalid ? '' : null"
            [attr.data-success]="successMessage && !isInvalid ? '' : null"
            [attr.data-disabled]="disabled ? '' : null"
          >
            <fast-icon [icon]="hashIcon" className="size-4 text-fg-tertiary" />
            <input
              type="text"
              [attr.id]="controlId"
              placeholder="e.g. ABC-123"
              [disabled]="disabled ?? false"
              [attr.aria-invalid]="isInvalid ? 'true' : null"
              [attr.aria-required]="required ? 'true' : null"
              [attr.aria-describedby]="describedBy"
              [attr.class]="inputClass"
            />
          </div>
        </fast-field-frame>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFieldFrameComponent>;

/**
 * The shared shell every form field is built from: label, control slot, validation message, success confirmation,
 * and hint. Combine it with `fieldControl` and `fieldInput` when building a custom control that shares the design
 * system's field chrome and accessible description wiring.
 */
export const Playground: Story = {};

/** `errorMessage` with `invalid`: the label and box turn red, and the error is announced via `role="alert"`. */
export const Invalid: Story = {
  args: { invalid: true, touched: true, errorMessage: "This code has expired" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("textbox", { name: "Invite code" });
    await expectFieldError(canvasElement, control, "This code has expired", { required: true });
    await expect(control).toHaveAccessibleDescription(/From your invitation email/);
  },
};

/** `successMessage`: renders a green confirmation inside a polite live region while there is no error. */
export const Success: Story = {
  args: { successMessage: "Code accepted" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("textbox", { name: "Invite code" });
    await expect(canvas.getByRole("status")).toHaveTextContent("Code accepted");
    await expect(control).toHaveAccessibleDescription(/Code accepted/);
  },
};

/** Small (30px), medium (42px), and large (48px) field frames aligned with `fieldControl({ size })`. */
export const Sizes: Story = {
  render: () => ({
    props: {
      hashIcon: Hash,
      smallCls: fieldControl({ size: "small" }),
      mediumCls: fieldControl({ size: "medium" }),
      largeCls: fieldControl({ size: "large" }),
      inputCls: fieldInput,
      idSm: `ff-sz-sm-${++frameStoryUid}`,
      idMd: `ff-sz-md-${++frameStoryUid}`,
      idLg: `ff-sz-lg-${++frameStoryUid}`,
    },
    template: `
      <div class="flex max-w-115 flex-col gap-4">
        <fast-field-frame label="Small" size="small" [controlId]="idSm">
          <div [attr.class]="smallCls">
            <fast-icon [icon]="hashIcon" className="size-4 text-fg-tertiary" />
            <input type="text" [attr.id]="idSm" placeholder="ABC-123" [attr.class]="inputCls" />
          </div>
        </fast-field-frame>
        <fast-field-frame label="Medium" size="medium" [controlId]="idMd">
          <div [attr.class]="mediumCls">
            <fast-icon [icon]="hashIcon" className="size-4 text-fg-tertiary" />
            <input type="text" [attr.id]="idMd" placeholder="ABC-123" [attr.class]="inputCls" />
          </div>
        </fast-field-frame>
        <fast-field-frame label="Large" size="large" [controlId]="idLg">
          <div [attr.class]="largeCls">
            <fast-icon [icon]="hashIcon" className="size-4 text-fg-tertiary" />
            <input type="text" [attr.id]="idLg" placeholder="ABC-123" [attr.class]="inputCls" />
          </div>
        </fast-field-frame>
      </div>
    `,
  }),
};

/**
 * Horizontal orientation places the label in a 260px column beside the control for dense settings forms.
 * Pass `triggerLabel` when wrapping a button trigger so clicking the label does not activate it.
 */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Disabled frame dims the label and pairs with a disabled control box. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `hideLabel` visually hides the label with `sr-only` while preserving the control's accessible name. */
export const LabelHidden: Story = {
  args: { hideLabel: true, hint: undefined },
};

/** Tab moves focus into the framed input; the focus ring wraps the entire field box via `:focus-within`. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

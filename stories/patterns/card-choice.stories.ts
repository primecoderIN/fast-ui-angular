import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Building2, Rocket, ShieldCheck, Truck } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastCardChoiceComponent, type CardChoiceOption } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const PLANS: readonly CardChoiceOption[] = [
  {
    value: "starter",
    title: "Starter",
    description: "Up to 5 team members and core reporting.",
    icon: Rocket,
    badge: "$19/mo",
  },
  {
    value: "growth",
    title: "Growth",
    description: "Unlimited workspaces, SSO and audit logs.",
    icon: Building2,
    badge: "Popular",
  },
  {
    value: "enterprise",
    title: "Enterprise",
    description: "Dedicated infrastructure and custom SLA.",
    icon: ShieldCheck,
    badge: "Custom",
    disabled: true,
  },
];

const ADDONS: readonly CardChoiceOption[] = [
  {
    value: "priority",
    title: "Priority shipping",
    description: "Delivered in 1–2 business days.",
    icon: Truck,
    badge: "+$12",
  },
  {
    value: "insurance",
    title: "Parcel protection",
    description: "Full replacement for damaged items.",
    icon: ShieldCheck,
    badge: "+$5",
  },
];

@Component({
  selector: "sb-card-choice-interactions",
  imports: [FastCardChoiceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-140 flex-col gap-6">
      <fast-card-choice [options]="plans" [(value)]="plan" aria-label="Subscription plan" />
      <fast-card-choice
        [multiple]="true"
        [columns]="2"
        [options]="addons"
        [(value)]="selectedAddons"
        aria-label="Order add-ons"
      />
    </div>
  `,
})
class CardChoiceInteractionsHostComponent {
  protected readonly plans = PLANS;
  protected readonly addons = ADDONS;
  protected readonly plan = signal<string | string[]>("starter");
  protected readonly selectedAddons = signal<string | string[]>([]);
}

const meta: Meta<FastCardChoiceComponent> = {
  title: "Patterns/CardChoice",
  component: FastCardChoiceComponent,
  decorators: [moduleMetadata({ imports: [FastCardChoiceComponent] })],
  args: {
    options: PLANS,
    value: "growth",
    multiple: false,
    columns: 1,
    disabled: false,
    invalid: false,
    required: false,
  },
  argTypes: {
    columns: { control: "select", options: [1, 2, 3] },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-160">
        <fast-card-choice
          [options]="options"
          [(value)]="value"
          [multiple]="multiple"
          [columns]="columns"
          [disabled]="disabled"
          [invalid]="invalid"
          [required]="required"
          aria-label="Subscription plan"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCardChoiceComponent>;

/** Single-choice rich cards with `role="radiogroup"`, embedded radio indicators, icons, badges, and disabled option support. */
export const Playground: Story = {};

/** Multi-column comparison layout (`columns="3"`) collapsing cleanly on narrow screens. */
export const ThreeColumns: Story = {
  args: { columns: 3, value: "starter" },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-210">
        <fast-card-choice [options]="options" [(value)]="value" [columns]="3" aria-label="Subscription plan" />
      </div>
    `,
  }),
};

/** Multiple selection mode (`multiple="true"`) renders checkbox cards storing a `string[]` value. */
export const Multiple: Story = {
  args: { multiple: true, columns: 2, options: ADDONS, value: ["priority"] },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-140">
        <fast-card-choice
          [multiple]="true"
          [columns]="2"
          [options]="options"
          [(value)]="value"
          aria-label="Order add-ons"
        />
      </div>
    `,
  }),
};

/** Marks the card group invalid with `aria-invalid="true"` and error border styling. */
export const Invalid: Story = {
  args: { invalid: true, value: "" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radiogroup", { name: "Subscription plan" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disables every card across the entire choice group. */
export const Disabled: Story = {
  args: { disabled: true, value: "growth" },
};

/** Arrow keys move focus and select in single mode (skipping disabled cards); Tab and Space toggle checkboxes in multiple mode. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

/** Verifies single-choice radio clicking, arrow-key switching, and multi-select checkbox toggling. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [CardChoiceInteractionsHostComponent] })],
  render: () => ({
    template: `<sb-card-choice-interactions />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const starter = canvas.getByRole("radio", { name: /Starter/ });
    const growth = canvas.getByRole("radio", { name: /Growth/ });

    await expect(starter).toBeChecked();
    await userEvent.click(growth);
    await expect(growth).toBeChecked();
    await expect(starter).not.toBeChecked();

    await userEvent.keyboard(readingKeys().previous);
    await expect(starter).toBeChecked();

    const priority = canvas.getByRole("checkbox", { name: /Priority shipping/ });
    const insurance = canvas.getByRole("checkbox", { name: /Parcel protection/ });
    await userEvent.click(priority);
    await userEvent.click(insurance);
    await expect(priority).toBeChecked();
    await expect(insurance).toBeChecked();
  },
};

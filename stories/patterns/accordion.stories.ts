import { ChangeDetectionStrategy, Component, computed, signal, viewChild, type TemplateRef } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  FastAccordionComponent,
  FastAccordionItemComponent,
  FastButtonComponent,
  type AccordionItem,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const ITEMS: readonly AccordionItem[] = [
  { id: "shipping", title: "Shipping", content: "Orders leave the warehouse within one working day." },
  { id: "returns", title: "Returns", content: "Return anything within 30 days for a full refund." },
  { id: "warranty", title: "Warranty", content: "Every product has a two year warranty." },
  { id: "gift", title: "Gift cards", content: "Not available in this region.", disabled: true },
];

@Component({
  selector: "sb-accordion-controlled",
  imports: [FastAccordionComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-120 flex-col gap-3">
      <div class="flex flex-wrap gap-2">
        <fast-button size="small" variant="secondary" (clicked)="openSection('shipping')">Open Shipping</fast-button>
        <fast-button size="small" variant="secondary" (clicked)="openSection('warranty')">Open Warranty</fast-button>
        <fast-button size="small" variant="subtle" (clicked)="value.set([])">Collapse all</fast-button>
      </div>
      <fast-accordion [items]="items" [(value)]="value" />
      <code class="text-caption text-fg-secondary">open: {{ value().join(", ") || "none" }}</code>
    </div>
  `,
})
class AccordionControlledHostComponent {
  protected readonly items = ITEMS;
  protected readonly value = signal<string[]>(["warranty"]);

  protected openSection(id: string): void {
    this.value.set([id]);
  }
}

@Component({
  selector: "sb-accordion-nested",
  imports: [FastAccordionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #innerTpl>
      <fast-accordion [headingLevel]="4" [items]="innerItems" [(value)]="innerValue" />
    </ng-template>
    <div class="max-w-120">
      <fast-accordion [items]="outerItems()" [(value)]="outerValue" />
    </div>
  `,
})
class AccordionNestedHostComponent {
  private readonly innerTpl = viewChild<TemplateRef<unknown>>("innerTpl");

  protected readonly innerItems: readonly AccordionItem[] = [
    { id: "standard", title: "Standard delivery", content: "Three to five working days." },
    { id: "express", title: "Express delivery", content: "The next working day." },
  ];
  protected readonly innerValue = signal<string[]>([]);
  protected readonly outerValue = signal<string[]>(["shipping"]);

  protected readonly outerItems = computed<readonly AccordionItem[]>(() => [
    { id: "shipping", title: "Shipping", contentTemplate: this.innerTpl() },
    { id: "returns", title: "Returns", content: "Return anything within 30 days for a full refund." },
  ]);
}

const meta: Meta<FastAccordionComponent> = {
  title: "Patterns/Accordion",
  component: FastAccordionComponent,
  decorators: [moduleMetadata({ imports: [FastAccordionComponent, FastAccordionItemComponent] })],
  args: {
    items: ITEMS,
    value: ["shipping"],
    multiple: false,
    disabled: false,
    headingLevel: 3,
    variant: "flush",
  },
  argTypes: {
    variant: { control: "select", options: ["flush", "bordered"] },
    headingLevel: { control: "select", options: [2, 3, 4, 5, 6] },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-120">
        <fast-accordion
          [items]="items"
          [(value)]="value"
          [multiple]="multiple"
          [disabled]="disabled"
          [headingLevel]="headingLevel"
          [variant]="variant"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAccordionComponent>;

/** One section open at a time: opening another closes the first. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText(/within one working day/)).toBeVisible();
  },
};

/** `variant="bordered"` wraps the accordion in a card-like bordered surface container. */
export const Bordered: Story = {
  args: { variant: "bordered", value: ["shipping"] },
};

/** Declarative `<fast-accordion-item>` children project rich templates directly without building TS arrays. */
export const Declarative: Story = {
  render: () => ({
    template: `
      <div class="max-w-120">
        <fast-accordion variant="bordered" [value]="['billing']">
          <fast-accordion-item id="billing" title="Billing & invoices">
            <p class="m-0">Download VAT-ready PDF invoices directly from account settings.</p>
          </fast-accordion-item>
          <fast-accordion-item id="security" title="Security & SSO">
            <p class="m-0">SAML 2.0 and OIDC single sign-on are included on enterprise plans.</p>
          </fast-accordion-item>
        </fast-accordion>
      </div>
    `,
  }),
};

/** `multiple` lets any number of sections stay open simultaneously. */
export const Multiple: Story = {
  args: { multiple: true, value: ["shipping", "returns"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: "Returns" })).toHaveAttribute("aria-expanded", "true");
  },
};

/** `headingLevel` sets the ARIA heading level of section triggers so the page outline stays in order. */
export const HeadingLevel: Story = {
  args: { headingLevel: 2, value: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(4);
  },
};

/** The parent component controls open sections through two-way `[(value)]` binding. */
export const Controlled: Story = {
  decorators: [moduleMetadata({ imports: [AccordionControlledHostComponent] })],
  render: () => ({
    template: `<sb-accordion-controlled />`,
  }),
};

/** Disables every section trigger across the accordion. */
export const Disabled: Story = {
  args: { disabled: true, value: [] },
};

/** Tab moves to the first heading; ArrowDown and ArrowUp move between headings, Home and End jump to first and last; Enter or Space toggles. */
export const Keyboard: Story = {
  args: { value: [] },
  ...keyboardFocus("button"),
};

/** Opening a section closes the previous one, disabled items stay locked, and arrow keys skip disabled triggers. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { value: ["shipping"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shipping = canvas.getByRole("button", { name: "Shipping" });
    const returns = canvas.getByRole("button", { name: "Returns" });
    const warranty = canvas.getByRole("button", { name: "Warranty" });

    await userEvent.click(returns);
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(shipping).toHaveAttribute("aria-expanded", "false"));

    await expect(canvas.getByRole("button", { name: "Gift cards" })).toBeDisabled();

    shipping.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(returns).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(warranty).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(shipping).toHaveFocus();
  },
};

/** Nested accordion: arrow keys stay scoped to the inner headings and never jump to the outer accordion triggers. */
export const NestedInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [AccordionNestedHostComponent] })],
  render: () => ({
    template: `<sb-accordion-nested />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const standard = await canvas.findByRole("button", { name: "Standard delivery" });
    const express = canvas.getByRole("button", { name: "Express delivery" });
    standard.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(express).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(standard).toHaveFocus();

    const shipping = canvas.getByRole("button", { name: "Shipping" });
    shipping.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: "Returns" })).toHaveFocus();
  },
};

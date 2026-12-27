import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import {
  FastAffixComponent,
  FastBackToTopComponent,
  FastReorderListComponent,
  FastWatermarkComponent,
  type ReorderItem,
} from "@primecoderin/fast-ui-angular";

const ITEMS: readonly ReorderItem[] = [
  { id: "1", label: "Authentication", description: "OAuth 2.0 & SAML SSO" },
  { id: "2", label: "Billing", description: "Usage-based invoices & webhooks" },
  { id: "3", label: "Audit logs", description: "Immutable event streaming" },
];

const meta: Meta<FastReorderListComponent> = {
  title: "Patterns/EnterpriseAdmin",
  component: FastReorderListComponent,
  decorators: [
    moduleMetadata({
      imports: [FastReorderListComponent, FastWatermarkComponent, FastAffixComponent, FastBackToTopComponent],
    }),
  ],
  args: {
    items: ITEMS,
    ariaLabel: "Priority queue",
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="flex max-w-xl flex-col gap-6">
        <fast-affix [offsetTop]="8">
          <div class="rounded-md border border-line bg-surface px-3 py-2 text-caption font-semibold text-fg shadow-xs">
            Sticky affixed toolbar header
          </div>
        </fast-affix>

        <fast-reorder-list [(items)]="items" [aria-label]="ariaLabel" />

        <fast-watermark text="CONFIDENTIAL" subtext="Internal Preview" className="rounded-lg border border-line bg-surface p-6">
          <h4 class="m-0 text-body font-semibold text-fg">Quarterly financial summary</h4>
          <p class="mt-1 mb-0 text-body-sm text-fg-secondary">
            Protected by a CSP-friendly inline SVG diagonal watermark layer.
          </p>
        </fast-watermark>

        <div class="flex justify-end">
          <fast-back-to-top position="static" alwaysVisible showLabel label="Back to top" />
        </div>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastReorderListComponent>;

/** Enterprise admin building blocks: `ReorderList`, `Watermark`, `Affix`, and `BackToTop`. */
export const Playground: Story = {};

/** Clicking Move down reorders items cleanly and announces the new position. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Move down: Authentication" }));
    const listItems = canvas.getAllByRole("listitem");
    await expect(listItems[0]).toHaveTextContent("Billing");
    await expect(listItems[1]).toHaveTextContent("Authentication");
  },
};

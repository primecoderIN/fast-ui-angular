import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastButtonComponent, FastResultComponent, type ResultStatus } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const STATUSES: readonly { status: ResultStatus; title: string; description: string }[] = [
  { status: "success", title: "Transfer completed", description: "Funds arrived in the destination account." },
  { status: "error", title: "Payment declined", description: "Check the card details or try another payment method." },
  { status: "warning", title: "Verification pending", description: "Some payouts are paused until documents clear." },
  { status: "info", title: "Import scheduled", description: "We will email you once all rows finish processing." },
  { status: "not-found", title: "Page not found", description: "The record you requested was moved or deleted." },
  { status: "forbidden", title: "Access denied", description: "Ask an administrator to grant billing permissions." },
];

const meta: Meta<FastResultComponent> = {
  title: "Patterns/Result",
  component: FastResultComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastResultComponent] })],
  args: {
    status: "success",
    title: "Payment complete",
    description: "Receipt #INV-2041 has been emailed to billing@northwind.example.",
    headingLevel: "h2",
    announce: "none",
  },
  argTypes: {
    status: { control: "select", options: ["success", "error", "warning", "info", "not-found", "forbidden"] },
    headingLevel: { control: "select", options: ["h1", "h2", "h3"] },
    announce: { control: "select", options: ["none", "polite", "assertive"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-lg">
        <fast-result
          [status]="status"
          [title]="title"
          [description]="description"
          [headingLevel]="headingLevel"
          [announce]="announce"
        >
          <fast-button variant="primary">View receipt</fast-button>
          <fast-button variant="secondary">Back to dashboard</fast-button>
        </fast-result>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastResultComponent>;

/** Full-section outcome display pairing a semantic state icon disc, headline, description, and action buttons. */
export const Playground: Story = {};

/** All six built-in outcome statuses (`success`, `error`, `warning`, `info`, `not-found`, `forbidden`) with default icons and tones. */
export const Statuses: Story = {
  render: () => ({
    props: { statuses: STATUSES },
    template: `
      <div class="grid gap-6 md:grid-cols-2">
        @for (item of statuses; track item.status) {
          <fast-result [status]="item.status" [title]="item.title" [description]="item.description" />
        }
      </div>
    `,
  }),
};

/** Projected structured error details alongside an assertive live-region announcement and recovery button. */
export const WithDetails: Story = {
  render: () => ({
    template: `
      <div class="max-w-lg">
        <fast-result
          status="error"
          title="Submission failed"
          description="Fix the items below before sending the report again."
          announce="assertive"
        >
          <div class="flex w-full flex-col items-center gap-4">
            <fast-button variant="primary">Retry submission</fast-button>
            <div class="w-full rounded-md border border-line bg-faint p-4 text-start text-body-sm text-fg-secondary">
              <p class="m-0 font-semibold text-fg">Error reference: ERR-4092</p>
              <p class="m-0 mt-1">Tax registration number is missing for the selected region.</p>
            </div>
          </div>
        </fast-result>
      </div>
    `,
  }),
};

/** Tab focuses projected primary and secondary outcome action buttons in DOM order. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies semantic heading levels (`h1`/`h2`/`h3`) and live-region roles (`alert` and `status`). */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `
      <div class="flex flex-col gap-6">
        <fast-result status="not-found" title="Invoice not found" headingLevel="h1" />
        <fast-result status="error" title="Could not save" announce="assertive" />
        <fast-result status="success" title="Saved" announce="polite" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Invoice not found" })).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent("Could not save");
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
  },
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import {
  FastStatusBadgeComponent,
  FastTableBodyComponent,
  FastTableCaptionComponent,
  FastTableCellComponent,
  FastTableComponent,
  FastTableFooterComponent,
  FastTableHeadComponent,
  FastTableHeaderCellComponent,
  FastTableRowComponent,
  type StatusTone,
} from "@primecoderin/fast-ui-angular";

interface InvoiceRow {
  id: string;
  customer: string;
  status: string;
  tone: StatusTone;
  amount: string;
}

const INVOICES: readonly InvoiceRow[] = [
  { id: "INV-2041", customer: "Northwind Ltd", status: "Paid", tone: "success", amount: "$1,420.00" },
  { id: "INV-2042", customer: "Contoso Studio", status: "Pending", tone: "pending", amount: "$840.00" },
  { id: "INV-2043", customer: "Fabrikam Co", status: "Overdue", tone: "error", amount: "$2,190.00" },
  { id: "INV-2044", customer: "Litware Labs", status: "Paid", tone: "success", amount: "$650.00" },
];

const meta: Meta<FastTableComponent> = {
  title: "Components/Table",
  component: FastTableComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastStatusBadgeComponent,
        FastTableComponent,
        FastTableHeadComponent,
        FastTableBodyComponent,
        FastTableFooterComponent,
        FastTableRowComponent,
        FastTableHeaderCellComponent,
        FastTableCellComponent,
        FastTableCaptionComponent,
      ],
    }),
  ],
  args: {
    dense: false,
    striped: false,
  },
  argTypes: {
    dense: { control: "boolean" },
    striped: { control: "boolean" },
  },
  render: (args) => ({
    props: { ...args, invoices: INVOICES },
    template: `
      <fast-table [dense]="dense" [striped]="striped">
        <caption fastTableCaption>Quarterly invoices</caption>
        <thead fastTableHead>
          <tr fastTableRow>
            <th fastTableHeaderCell>Invoice</th>
            <th fastTableHeaderCell>Customer</th>
            <th fastTableHeaderCell>Status</th>
            <th fastTableHeaderCell align="end">Amount</th>
          </tr>
        </thead>
        <tbody fastTableBody>
          @for (invoice of invoices; track invoice.id) {
            <tr fastTableRow>
              <td fastTableCell className="font-medium text-fg">{{ invoice.id }}</td>
              <td fastTableCell>{{ invoice.customer }}</td>
              <td fastTableCell>
                <fast-status-badge [tone]="invoice.tone" [label]="invoice.status" [dot]="false" />
              </td>
              <td fastTableCell align="end" [numeric]="true">{{ invoice.amount }}</td>
            </tr>
          }
        </tbody>
      </fast-table>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTableComponent>;

/** Plain semantic HTML table styled with design-system tokens and an inline horizontal overflow wrapper. */
export const Playground: Story = {};

/** Compact cell padding for dense summaries and side panels. */
export const Dense: Story = {
  args: { dense: true },
};

/** Subtle alternating body row shading to guide the eye across wide tables. */
export const Striped: Story = {
  args: { striped: true },
};

const renderSelectedAndFooter = () => ({
  props: { invoices: INVOICES },
  template: `
    <fast-table>
      <caption fastTableCaption [visuallyHidden]="true">Selected invoices summary</caption>
      <thead fastTableHead>
        <tr fastTableRow>
          <th fastTableHeaderCell>Invoice</th>
          <th fastTableHeaderCell>Customer</th>
          <th fastTableHeaderCell align="end">Amount</th>
        </tr>
      </thead>
      <tbody fastTableBody>
        @for (invoice of invoices; track invoice.id; let i = $index) {
          <tr fastTableRow [selected]="i === 1">
            <td fastTableCell className="font-medium text-fg">{{ invoice.id }}</td>
            <td fastTableCell>{{ invoice.customer }}</td>
            <td fastTableCell align="end" [numeric]="true">{{ invoice.amount }}</td>
          </tr>
        }
      </tbody>
      <tfoot fastTableFooter>
        <tr fastTableRow>
          <td fastTableCell colspan="2">Total</td>
          <td fastTableCell align="end" [numeric]="true">$5,100.00</td>
        </tr>
      </tfoot>
    </fast-table>
  `,
});

/** Highlighted selected rows paired with a visually hidden caption and a summary `tfoot[fastTableFooter]`. */
export const SelectedAndFooter: Story = {
  render: renderSelectedAndFooter,
};

/** Verifies semantic table roles, accessible caption naming, `scope="col"` headers, and selected row state. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: renderSelectedAndFooter,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Selected invoices summary" });
    const rows = within(table).getAllByRole("row");
    // 1 header + 4 body + 1 footer
    await expect(rows).toHaveLength(6);
    await expect(rows[2]).toHaveAttribute("data-selected", "");
    const headers = within(table).getAllByRole("columnheader");
    await expect(headers).toHaveLength(3);
    await expect(headers[0]).toHaveAttribute("scope", "col");
  },
};

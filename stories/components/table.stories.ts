import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import {
  FastTableBodyComponent,
  FastTableCaptionComponent,
  FastTableCellComponent,
  FastTableComponent,
  FastTableFooterComponent,
  FastTableHeadComponent,
  FastTableHeaderCellComponent,
  FastTableRowComponent,
} from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTableComponent> = {
  title: "Components/Table",
  component: FastTableComponent,
  decorators: [
    moduleMetadata({
      imports: [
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
  args: { striped: true, dense: false },
  render: (args) => ({
    props: args,
    template: `
      <fast-table [striped]="striped" [dense]="dense" aria-label="Package summary">
        <fast-table-caption>Angular APF bundle overview</fast-table-caption>
        <thead fastTableHead>
          <tr fastTableRow>
            <th fastTableHeaderCell>Layer</th>
            <th fastTableHeaderCell align="end">Count</th>
          </tr>
        </thead>
        <tbody fastTableBody>
          <tr fastTableRow>
            <td fastTableCell>Standalone Components</td>
            <td fastTableCell align="end" [numeric]="true">166</td>
          </tr>
          <tr fastTableRow>
            <td fastTableCell>Signal Primitives</td>
            <td fastTableCell align="end" [numeric]="true">29</td>
          </tr>
          <tr fastTableRow>
            <td fastTableCell>CDK Harnesses</td>
            <td fastTableCell align="end" [numeric]="true">14</td>
          </tr>
        </tbody>
        <tfoot fastTableFooter>
          <tr fastTableRow>
            <td fastTableCell>Design Tokens</td>
            <td fastTableCell align="end" [numeric]="true">161</td>
          </tr>
        </tfoot>
      </fast-table>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTableComponent>;

export const Playground: Story = {};
export const Dense: Story = { args: { dense: true, striped: true } };

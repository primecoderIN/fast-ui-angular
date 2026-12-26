import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastDataTableComponent, type DataTableColumn, type DataTableSort } from "@primecoderin/fast-ui-angular";

interface MetricRow extends Record<string, unknown> {
  id: string;
  entry: string;
  components: number;
  peers: string;
}

const ROWS: readonly MetricRow[] = [
  { id: "main", entry: "@primecoderin/fast-ui-angular", components: 130, peers: "@angular/cdk" },
  { id: "forms", entry: "@primecoderin/fast-ui-angular/forms", components: 28, peers: "@angular/forms" },
  { id: "charts", entry: "@primecoderin/fast-ui-angular/charts", components: 6, peers: "None (Pure SVG)" },
  { id: "editor", entry: "@primecoderin/fast-ui-angular/editor", components: 2, peers: "@tiptap/*" },
];

const COLUMNS: readonly DataTableColumn<MetricRow>[] = [
  { key: "entry", header: "Entry", sortable: true },
  { key: "components", header: "Components", sortable: true, align: "end" },
  { key: "peers", header: "Optional Peer" },
];

const meta: Meta<FastDataTableComponent<MetricRow>> = {
  title: "Patterns/DataTable",
  component: FastDataTableComponent,
  decorators: [moduleMetadata({ imports: [FastDataTableComponent] })],
  render: () => ({
    props: {
      rows: ROWS,
      columns: COLUMNS,
      sort: { key: "components", direction: "desc" } as DataTableSort,
      selectedKeys: ["main"],
      expandedKeys: [],
      expandedText: (row: MetricRow) => `APF entry ${row.entry} ships ${row.components} standalone OnPush components.`,
    },
    template: `
      <fast-data-table
        [rows]="rows"
        [columns]="columns"
        [(sort)]="sort"
        [selectable]="true"
        [(selectedKeys)]="selectedKeys"
        [expandable]="true"
        [(expandedKeys)]="expandedKeys"
        [expandedText]="expandedText"
        aria-label="Package entries table"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDataTableComponent<MetricRow>>;

export const Playground: Story = {};

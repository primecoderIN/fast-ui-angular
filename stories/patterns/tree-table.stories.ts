import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastTreeTableComponent, type DataTableColumn, type TreeTableNode } from "@primecoderin/fast-ui-angular";

interface OrgRow extends Record<string, unknown> {
  name: string;
  role: string;
  members: number;
}

const COLUMNS: readonly DataTableColumn<OrgRow>[] = [
  { key: "name", header: "Department" },
  { key: "role", header: "Lead" },
  { key: "members", header: "Members", align: "end" },
];

const NODES: readonly TreeTableNode<OrgRow>[] = [
  {
    id: "eng",
    data: { name: "Engineering", role: "VP Engineering", members: 42 },
    children: [
      { id: "fe", data: { name: "Frontend", role: "Staff Engineer", members: 14 } },
      { id: "be", data: { name: "Backend", role: "Principal Engineer", members: 18 } },
    ],
  },
  {
    id: "design",
    data: { name: "Design", role: "Head of Design", members: 11 },
    children: [{ id: "ds", data: { name: "Design Systems", role: "Lead Designer", members: 4 } }],
  },
];

const meta: Meta<FastTreeTableComponent<OrgRow>> = {
  title: "Patterns/TreeTable",
  component: FastTreeTableComponent,
  decorators: [moduleMetadata({ imports: [FastTreeTableComponent] })],
  args: {
    nodes: NODES,
    columns: COLUMNS,
    expandedIds: ["eng"],
    selectedIds: [],
    selectable: true,
    dense: false,
    striped: false,
    loading: false,
    ariaLabel: "Organization tree",
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <fast-tree-table
        [nodes]="nodes"
        [columns]="columns"
        [(expandedIds)]="expandedIds"
        [(selectedIds)]="selectedIds"
        [selectable]="selectable"
        [dense]="dense"
        [striped]="striped"
        [loading]="loading"
        [aria-label]="ariaLabel"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTreeTableComponent<OrgRow>>;

/** Hierarchical tree grid with expandable branches, selection checkboxes, and RTL indentation. */
export const Playground: Story = {};

/** Skeleton loading placeholders while hierarchical data loads. */
export const Loading: Story = {
  args: { loading: true },
};

/** Expanding a collapsed branch reveals its nested child rows. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { expandedIds: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Frontend")).toBeNull();
    const expandBtns = canvas.getAllByRole("button", { name: "Expand row" });
    await userEvent.click(expandBtns[0]!);
    await expect(canvas.getByText("Frontend")).toBeVisible();
  },
};

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  viewChild,
  type TemplateRef,
} from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FolderKanban } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import {
  FastCardComponent,
  FastColumnComponent,
  FastDataTableComponent,
  FastEmptyStateComponent,
  FastStatusBadgeComponent,
  type DataTableColumn,
  type DataTableSort,
  type ToneName,
} from "@primecoderin/fast-ui-angular";

interface Project extends Record<string, unknown> {
  id: string;
  name: string;
  owner: string;
  status: string;
  tone: ToneName;
  tasks: number;
}

const PROJECTS: readonly Project[] = [
  { id: "PRJ-101", name: "Website redesign", owner: "Jane Doe", status: "Active", tone: "success", tasks: 14 },
  { id: "PRJ-102", name: "Mobile app", owner: "John Smith", status: "In progress", tone: "info", tasks: 32 },
  { id: "PRJ-103", name: "Data migration", owner: "Alex Lee", status: "Failed", tone: "error", tasks: 7 },
  { id: "PRJ-104", name: "Brand refresh", owner: "Sam Park", status: "Inactive", tone: "neutral", tasks: 0 },
];

/** Returns the first text cell from every body row in visual order. */
const rowNames = (table: HTMLElement): string[] =>
  within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => (row.querySelector("td")?.textContent ?? "").trim());

@Component({
  selector: "sb-data-table-host",
  imports: [FastCardComponent, FastDataTableComponent, FastEmptyStateComponent, FastStatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #statusTpl let-project>
      <fast-status-badge [tone]="project.tone" size="small" [label]="project.status" />
    </ng-template>
    <ng-template #emptyTpl>
      <fast-empty-state
        variant="inline"
        announce="polite"
        [icon]="folderIcon"
        title="No projects match"
        description="Try another search or clear the filters."
      />
    </ng-template>

    <div class="flex flex-col gap-2">
      <fast-card padding="none">
        <fast-data-table
          [rows]="rows()"
          [columns]="columns()"
          [(sort)]="sort"
          [selectable]="selectable()"
          [(selectedKeys)]="selectedKeys"
          selectAllLabel="Select all projects"
          [selectRowLabel]="selectRowLabel"
          [expandable]="expandable()"
          [(expandedKeys)]="expandedKeys"
          [expandRowLabel]="expandRowLabel"
          [expandedText]="expandedText"
          [loading]="loading()"
          [loadingRows]="loadingRows()"
          [dense]="dense()"
          [striped]="striped()"
          [rowClickable]="rowClickable()"
          [emptyTemplate]="emptyTpl"
          (rowClick)="onRowClick($event)"
          aria-label="Projects"
        />
      </fast-card>
      @if (rowClickable()) {
        <code class="text-caption text-fg-secondary">
          activated: {{ lastActivated() || "none" }} ({{ activationCount() }})
        </code>
      }
    </div>
  `,
})
class DataTableStoryHostComponent {
  readonly rows = input<readonly Project[]>(PROJECTS);
  readonly selectable = input<boolean>(false);
  readonly expandable = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly loadingRows = input<number>(3);
  readonly dense = input<boolean>(false);
  readonly striped = input<boolean>(false);
  readonly rowClickable = input<boolean>(false);

  private readonly statusTpl = viewChild<TemplateRef<{ $implicit: Project; row: Project }>>("statusTpl");

  protected readonly folderIcon = FolderKanban;
  protected readonly sort = signal<DataTableSort | null>(null);
  protected readonly selectedKeys = signal<string[]>([]);
  protected readonly expandedKeys = signal<string[]>([]);
  protected readonly lastActivated = signal("");
  protected readonly activationCount = signal(0);

  protected readonly columns = computed<readonly DataTableColumn<Project>[]>(() => [
    { key: "name", header: "Name", sortable: true, width: "34%" },
    { key: "owner", header: "Owner", sortable: true },
    { key: "status", header: "Status", cellTemplate: this.statusTpl() },
    { key: "tasks", header: "Tasks", align: "end" },
  ]);

  protected readonly selectRowLabel = (project: Project): string => `Select ${project.name}`;
  protected readonly expandRowLabel = (project: Project): string => `Details of ${project.name}`;
  protected readonly expandedText = (project: Project): string =>
    `${project.name}: ${project.tasks} tasks, owned by ${project.owner}.`;

  protected onRowClick(project: Project): void {
    this.lastActivated.set(project.name);
    this.activationCount.update((n) => n + 1);
  }
}

@Component({
  selector: "sb-data-table-states",
  imports: [FastCardComponent, FastDataTableComponent, FastEmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #archivedEmptyTpl>
      <fast-empty-state variant="inline" announce="polite" title="Nothing archived" />
    </ng-template>
    <div class="flex flex-col gap-4">
      <fast-card padding="none">
        <fast-data-table
          [rows]="rows"
          [columns]="columns"
          [loading]="true"
          [loadingRows]="2"
          aria-label="Loading projects"
        />
      </fast-card>
      <fast-card padding="none">
        <fast-data-table
          [rows]="[]"
          [columns]="columns"
          [emptyTemplate]="archivedEmptyTpl"
          aria-label="Archived projects"
        />
      </fast-card>
    </div>
  `,
})
class DataTableStatesHostComponent {
  protected readonly rows = PROJECTS;
  protected readonly columns: readonly DataTableColumn<Project>[] = [
    { key: "name", header: "Name", sortable: true },
    { key: "owner", header: "Owner", sortable: true },
    { key: "status", header: "Status" },
    { key: "tasks", header: "Tasks", align: "end" },
  ];
}

@Component({
  selector: "sb-data-table-enterprise",
  imports: [FastCardComponent, FastColumnComponent, FastDataTableComponent, FastStatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="none">
      <fast-data-table
        [rows]="rows"
        filterable
        multiSort
        columnToggleable
        exportable
        exportFilename="projects.csv"
        aria-label="Enterprise projects"
      >
        <fast-column key="name" header="Name" sortable filterable pinned="start" width="32%" />
        <fast-column key="owner" header="Owner" sortable filterable />
        <fast-column key="status" header="Status">
          <ng-template let-project>
            <fast-status-badge [tone]="project.tone" size="small">{{ project.status }}</fast-status-badge>
          </ng-template>
        </fast-column>
        <fast-column key="tasks" header="Tasks" sortable align="end" pinned="end" />
      </fast-data-table>
    </fast-card>
  `,
})
class DataTableEnterpriseHostComponent {
  protected readonly rows = PROJECTS;
}

const meta: Meta<FastDataTableComponent<Project>> = {
  title: "Patterns/DataTable",
  component: FastDataTableComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastDataTableComponent,
        DataTableStoryHostComponent,
        DataTableStatesHostComponent,
        DataTableEnterpriseHostComponent,
      ],
    }),
  ],
  args: {
    selectable: false,
    expandable: false,
    loading: false,
    loadingRows: 3,
    dense: false,
    striped: false,
    rowClickable: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-data-table-host
        [selectable]="selectable"
        [expandable]="expandable"
        [loading]="loading"
        [loadingRows]="loadingRows"
        [dense]="dense"
        [striped]="striped"
        [rowClickable]="rowClickable"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDataTableComponent<Project>>;

/** Sortable columns expose header buttons and `aria-sort`, numeric columns right-align (`align: "end"`), and custom cell templates render rich badges. */
export const Playground: Story = {};

/** `selectable` adds a checkbox column with an indeterminate select-all header, per-row selection labels, and `aria-selected` rows. */
export const Selection: Story = {
  args: { selectable: true, rowClickable: true },
};

/** `expandable` adds a disclosure chevron at the start of the first cell with `aria-expanded`/`aria-controls`, while clicking anywhere on the row also toggles details. */
export const Expandable: Story = {
  args: { expandable: true },
};

/** Combines `dense` row padding with `striped` alternating row backgrounds for high-density data tables. */
export const DenseAndStriped: Story = {
  args: { dense: true, striped: true },
};

/** `loading` renders animated skeleton placeholder rows and sets `aria-busy="true"` on the table. */
export const Loading: Story = {
  args: { loading: true, loadingRows: 3 },
};

/** With zero rows, `emptyTemplate` renders an inline `FastEmptyStateComponent` inside the table body. */
export const Empty: Story = {
  render: () => ({
    template: `<sb-data-table-host [rows]="[]" />`,
  }),
};

/** Declarative `<fast-column>` children with global + per-column filters, Shift+Click multi-column sorting, logical column pinning, and CSV export. */
export const DeclarativeEnterprise: Story = {
  render: () => ({
    template: `<sb-data-table-enterprise />`,
  }),
};

/** Server-side `lazy` mode skips client sorting/filtering, emits `(stateChange)`, supports `[(hiddenColumns)]`, and renders a `<tfoot>` summary via `[footerTemplate]`. */
export const LazyAndFooter: Story = {
  render: () => ({
    props: {
      rows: PROJECTS,
      columns: [
        { key: "name", header: "Name", sortable: true },
        { key: "owner", header: "Owner", sortable: true },
        { key: "status", header: "Status" },
        { key: "tasks", header: "Tasks", align: "end" as const },
      ],
      hiddenColumns: ["status"],
    },
    template: `
      <ng-template #summaryTpl let-rows let-cols="columns">
        <tr>
          <td [attr.colspan]="cols.length" class="px-5 py-2.5 text-end text-caption text-fg-secondary">
            Showing {{ rows.length }} server rows ({{ cols.length }} visible columns)
          </td>
        </tr>
      </ng-template>
      <fast-data-table
        aria-label="Lazy projects"
        [rows]="rows"
        [columns]="columns"
        lazy
        [hiddenColumns]="hiddenColumns"
        [footerTemplate]="summaryTpl"
      />
    `,
  }),
};

/** Tab reaches each sortable header button in order; Enter or Space cycles ascending/descending sort. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole("button", { name: "Name" });
    await userEvent.tab();
    await expect(name).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Owner" })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(canvas.getByRole("columnheader", { name: "Owner" })).toHaveAttribute("aria-sort", "ascending");
  },
};

/** Clicking a sortable header sorts ascending, then descending, updating `aria-sort` and row order. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Projects" });
    const nameHeader = canvas.getByRole("columnheader", { name: "Name" });

    await expect(nameHeader).toHaveAttribute("aria-sort", "none");
    await expect(canvas.getByRole("columnheader", { name: "Status" })).not.toHaveAttribute("aria-sort");

    await userEvent.click(within(nameHeader).getByRole("button", { name: "Name" }));
    await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(rowNames(table)).toEqual(["Brand refresh", "Data migration", "Mobile app", "Website redesign"]);

    await userEvent.click(within(nameHeader).getByRole("button", { name: "Name" }));
    await expect(nameHeader).toHaveAttribute("aria-sort", "descending");
    await expect(rowNames(table)[0]).toBe("Website redesign");
  },
};

/** Select-all checks/clears every row and enters `mixed` state on partial selection; row checkboxes never trigger row activation. */
export const SelectionInteractions: Story = {
  args: { selectable: true, rowClickable: true },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole("checkbox", { name: "Select all projects" });
    await userEvent.click(all);
    for (const row of canvas.getAllByRole("row").slice(1)) {
      await expect(row).toHaveAttribute("aria-selected", "true");
    }

    await userEvent.click(canvas.getByRole("checkbox", { name: "Select Mobile app" }));
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await expect(canvas.getByRole("row", { name: /Mobile app/ })).toHaveAttribute("aria-selected", "false");
    await expect(canvas.getByText("activated: none (0)")).toBeVisible();

    await userEvent.click(all);
    await expect(all).toBeChecked();
    await userEvent.click(all);
    for (const row of canvas.getAllByRole("row").slice(1)) {
      await expect(row).toHaveAttribute("aria-selected", "false");
    }

    const row = canvas.getByRole("row", { name: /Data migration/ });
    await userEvent.click(within(row).getByText("Alex Lee"));
    await expect(canvas.getByText("activated: Data migration (1)")).toBeVisible();
    row.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(canvas.getByText("activated: Data migration (3)")).toBeVisible();
  },
};

/** Disclosure button toggles details with `aria-expanded` and `aria-controls` while preserving focus; clicking the row also expands. */
export const ExpansionInteractions: Story = {
  args: { expandable: true },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panelText = "Mobile app: 32 tasks, owned by John Smith.";
    const button = canvas.getByRole("button", { name: "Details of Mobile app" });

    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).not.toHaveAttribute("aria-controls");
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText(panelText)).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const panelId = button.getAttribute("aria-controls") ?? "";
    await expect(document.getElementById(panelId)).toHaveTextContent(panelText);
    await expect(button).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByText(panelText)).not.toBeInTheDocument();

    const row = canvas.getByRole("row", { name: /Mobile app/ });
    await expect(row).not.toHaveAttribute("tabindex");
    await userEvent.click(within(row).getByText("John Smith"));
    await expect(canvas.getByText(panelText)).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "true");
  },
};

/** Loading tables mark `aria-busy="true"` with skeleton rows, and empty tables announce their empty state. */
export const StateInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-data-table-states />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const loading = canvas.getByRole("table", { name: "Loading projects" });
    await expect(loading).toHaveAttribute("aria-busy", "true");
    await expect(within(loading).getAllByRole("row")).toHaveLength(3);
    await expect(within(loading).queryByText("Website redesign")).not.toBeInTheDocument();
    await expect(canvas.getByRole("status")).toHaveTextContent("Nothing archived");
  },
};

import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, within } from "storybook/test";
import { FastPaginationComponent, type PaginationLabels } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const LABELS: PaginationLabels = {
  navigation: "Pagination",
  previous: "Previous",
  next: "Next",
  pageSize: "Rows per page",
  page: (page: number) => `Page ${page}`,
  summary: ({ from, to, total }) => `Showing ${from}–${to} of ${total}`,
};

@Component({
  selector: "sb-pagination-interactive-demo",
  imports: [FastPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-pagination
      [page]="page()"
      (pageChange)="page.set($event)"
      [pageSize]="pageSize()"
      (pageSizeChange)="onPageSizeChange($event)"
      [totalItems]="250"
      [pageSizeOptions]="[20, 50, 100]"
      [labels]="labels"
    />
  `,
})
class PaginationInteractiveDemo {
  readonly labels = LABELS;
  readonly page = signal(1);
  readonly pageSize = signal(20);

  onPageSizeChange(next: number): void {
    this.pageSize.set(next);
    this.page.set(1);
  }
}

@Component({
  selector: "sb-pagination-end-demo",
  imports: [FastPaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-2">
      <fast-pagination
        [page]="page()"
        (pageChange)="onPage($event)"
        [pageSize]="20"
        [totalItems]="40"
        [labels]="labels"
      />
      <code class="text-caption text-fg-secondary">changes: {{ changes() }}</code>
    </div>
  `,
})
class PaginationEndDemo {
  readonly labels = LABELS;
  readonly page = signal(1);
  readonly changes = signal(0);

  onPage(next: number): void {
    this.page.set(next);
    this.changes.update((c) => c + 1);
  }
}

const EDGE_CASES = [
  { name: "Last page", page: 13, pageSize: 20, totalItems: 250 },
  { name: "Middle page", page: 5, pageSize: 20, totalItems: 180 },
  { name: "One page hidden", page: 4, pageSize: 20, totalItems: 180 },
  { name: "No items", page: 1, pageSize: 20, totalItems: 0 },
  { name: "Page past the end", page: 99, pageSize: 20, totalItems: 64 },
] as const;

const pageNumbers = (bar: HTMLElement) =>
  within(bar)
    .getAllByRole("button", { name: /^Page \d+$/ })
    .map((button) => Number(button.textContent));

const meta: Meta<FastPaginationComponent> = {
  title: "Patterns/Pagination",
  component: FastPaginationComponent,
  decorators: [moduleMetadata({ imports: [FastPaginationComponent] })],
  args: {
    page: 1,
    pageSize: 20,
    totalItems: 250,
    pageSizeOptions: [20, 50, 100],
    labels: LABELS,
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-pagination
        [(page)]="page"
        [(pageSize)]="pageSize"
        [totalItems]="totalItems"
        [totalPages]="totalPages"
        [pageSizeOptions]="pageSizeOptions"
        [labels]="labels"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastPaginationComponent>;

/** Full table-footer pagination bar with page-size selector, live item range summary, page numbers with gaps, and Previous/Next controls. */
export const Playground: Story = {};

/** Without `pageSizeOptions`, only the live item range summary and page controls render. */
export const WithoutPageSize: Story = {
  args: { pageSizeOptions: undefined, totalItems: 64 },
};

/** Compact standalone mode (`totalPages` without `totalItems`) for card grids or search results. */
export const Compact: Story = {
  args: { totalItems: undefined, totalPages: 12, page: 5, pageSizeOptions: undefined },
};

/** Tab moves through the page-size select, Previous, page numbers, and Next; the current page carries `aria-current="page"` and chevrons mirror in RTL. */
export const Keyboard: Story = {
  ...keyboardFocus('[aria-current="page"]'),
};

/** Clicking page numbers and Next updates the active page and range summary; changing page size resets to page 1. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [PaginationInteractiveDemo] })],
  render: () => ({ template: `<sb-pagination-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pager = within(canvas.getByRole("navigation", { name: "Pagination" }));
    await expect(pager.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");

    await userEvent.click(pager.getByRole("button", { name: "Page 2" }));
    await expect(pager.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(pager.getByRole("button", { name: "Next" }));
    await expect(pager.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Showing 41–60 of 250")).toBeVisible();

    await userEvent.click(canvas.getByRole("combobox", { name: "Rows per page" }));
    await userEvent.click(screen.getByRole("option", { name: "50" }));
    await expect(pager.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Showing 1–50 of 250")).toBeVisible();
  },
};

/** At the last page, Next becomes `aria-disabled="true"` rather than native `disabled` so keyboard focus stays in place and ignores extra presses. */
export const EndInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [PaginationEndDemo] })],
  render: () => ({ template: `<sb-pagination-end-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = within(canvas.getByRole("navigation", { name: "Pagination" })).getByRole("button", { name: "Next" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("changes: 1")).toBeVisible();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("changes: 1")).toBeVisible();
  },
};

/** Boundary cases: last page, middle page ellipsis, single-skipped-page expansion, empty dataset (`0–0 of 0`), and out-of-range page clamping. */
export const EdgeCases: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: {
      cases: EDGE_CASES.map((c) => ({ ...c, labels: { ...LABELS, navigation: c.name } })),
    },
    template: `
      <div class="flex flex-col gap-4">
        @for (item of cases; track item.name) {
          <fast-pagination
            [page]="item.page"
            [pageSize]="item.pageSize"
            [totalItems]="item.totalItems"
            [labels]="item.labels"
          />
        }
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = (name: string) => canvas.getByRole("navigation", { name });

    const last = within(bar("Last page"));
    await expect(last.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
    await expect(last.getByRole("button", { name: "Previous" })).not.toHaveAttribute("aria-disabled");
    await expect(pageNumbers(bar("Last page"))).toEqual([1, 12, 13]);

    await expect(pageNumbers(bar("Middle page"))).toEqual([1, 4, 5, 6, 9]);
    await expect(pageNumbers(bar("One page hidden"))).toEqual([1, 2, 3, 4, 5, 9]);

    const empty = within(bar("No items"));
    await expect(pageNumbers(bar("No items"))).toEqual([1]);
    await expect(empty.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");
    await expect(empty.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByText("Showing 0–0 of 0")).toBeVisible();

    await expect(within(bar("Page past the end")).getByRole("button", { name: "Page 4" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByText("Showing 61–64 of 64")).toBeVisible();
  },
};

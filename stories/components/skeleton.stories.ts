import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import {
  FastSkeletonCardComponent,
  FastSkeletonItemComponent,
  FastSkeletonTableComponent,
  FastSkeletonTextComponent,
} from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSkeletonTextComponent> = {
  title: "Components/Skeleton",
  component: FastSkeletonTextComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastSkeletonItemComponent,
        FastSkeletonTextComponent,
        FastSkeletonCardComponent,
        FastSkeletonTableComponent,
      ],
    }),
  ],
  args: {
    label: "Loading details",
    lines: 3,
  },
  argTypes: {
    lines: { control: { type: "number", min: 1, max: 8 } },
    label: { control: "text" },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="max-w-120">
        <fast-skeleton-text [lines]="lines" [label]="label" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSkeletonTextComponent>;

/** Combined overview of item, text, card, and table skeleton placeholders. */
export const Playground: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-2xl flex-col gap-5">
        <fast-skeleton-text [lines]="3" label="Loading summary" />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <fast-skeleton-card [lines]="3" label="Loading card" />
          <fast-skeleton-table [rows]="3" [columns]="3" label="Loading table" />
        </div>
      </div>
    `,
  }),
};

/** Lines of text that have not arrived; the last line is shorter, like a paragraph. */
export const Text: Story = {};

/** A heading bar and body lines inside a card surface. */
export const Card: Story = {
  render: () => ({
    template: `
      <div class="max-w-120">
        <fast-skeleton-card label="Loading the profile" [lines]="2" />
      </div>
    `,
  }),
};

/** Card placeholder with a media header block above the heading and lines. */
export const CardWithMedia: Story = {
  render: () => ({
    template: `
      <div class="max-w-120">
        <fast-skeleton-card label="Loading article" [hasMedia]="true" [lines]="2" />
      </div>
    `,
  }),
};

/** Header and rows for a table whose data is loading. */
export const Table: Story = {
  render: () => ({
    template: `
      <div class="max-w-160">
        <fast-skeleton-table label="Loading rows" [rows]="4" [columns]="5" />
      </div>
    `,
  }),
};

/** Single decorative placeholder blocks (`rect`, `circle`, `pill`) composed inside a labelled busy region. */
export const Item: Story = {
  render: () => ({
    template: `
      <div role="progressbar" aria-busy="true" aria-label="Loading totals" class="flex max-w-120 items-center gap-3">
        <fast-skeleton-item shape="circle" width="2.5rem" height="2.5rem" />
        <div class="flex flex-1 flex-col gap-2">
          <fast-skeleton-item height="1rem" width="40%" />
          <fast-skeleton-item height="0.75rem" width="80%" />
        </div>
        <fast-skeleton-item shape="pill" width="4rem" height="1.5rem" />
      </div>
    `,
  }),
};

/** Verifies loading regions announce `role="progressbar"`, `aria-busy="true"`, and caller-provided labels. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `
      <div class="flex max-w-120 flex-col gap-4">
        <fast-skeleton-text [lines]="3" label="Loading details" />
        <fast-skeleton-card [lines]="2" label="Loading the profile" />
        <fast-skeleton-table [rows]="2" [columns]="3" label="Loading rows" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Loading details", "Loading the profile", "Loading rows"]) {
      const region = canvas.getByRole("progressbar", { name });
      await expect(region).toHaveAttribute("aria-busy", "true");
    }
  },
};

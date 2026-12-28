import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Calendar, LayoutGrid, List } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastSegmentedControlComponent, type SegmentedItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const STATUS_ITEMS: readonly SegmentedItem[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const PERIOD_ITEMS: readonly SegmentedItem[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "custom", label: "Custom range" },
];

const VIEW_ITEMS: readonly SegmentedItem[] = [
  { value: "list", label: "List", icon: List },
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "calendar", label: "Calendar", icon: Calendar },
];

const meta: Meta<FastSegmentedControlComponent> = {
  title: "Components/SegmentedControl",
  component: FastSegmentedControlComponent,
  decorators: [moduleMetadata({ imports: [FastSegmentedControlComponent] })],
  args: {
    items: STATUS_ITEMS,
    value: "all",
    size: "medium",
    fullWidth: false,
    disabled: false,
    ariaLabel: "Filter by status",
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium"] },
    fullWidth: { control: "boolean" },
    disabled: { control: "boolean" },
    ariaLabel: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-segmented-control
        [items]="items"
        [(value)]="value"
        [size]="size"
        [fullWidth]="fullWidth"
        [disabled]="disabled"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSegmentedControlComponent>;

/** Mutually exclusive switcher for filtering a list or choosing a view mode. */
export const Playground: Story = {};

/** `fullWidth` stretches to the container and shares its width equally; a long label wraps cleanly. */
export const Fill: Story = {
  args: {
    fullWidth: true,
    items: PERIOD_ITEMS,
    value: "week",
    ariaLabel: "Period",
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-90">
        <fast-segmented-control
          [items]="items"
          [(value)]="value"
          [fullWidth]="fullWidth"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

/** Compact `small` and default `medium` heights for toolbars and page headers. */
export const Sizes: Story = {
  render: () => ({
    props: { items: STATUS_ITEMS, smallVal: "all", mediumVal: "active" },
    template: `
      <div class="flex flex-col items-start gap-3">
        <fast-segmented-control [items]="items" [(value)]="smallVal" size="small" aria-label="Small filter" />
        <fast-segmented-control [items]="items" [(value)]="mediumVal" size="medium" aria-label="Medium filter" />
      </div>
    `,
  }),
};

/** Segments can carry leading icons alongside short labels. */
export const WithIcons: Story = {
  args: {
    items: VIEW_ITEMS,
    value: "list",
    ariaLabel: "Layout view",
  },
};

/** Either the whole control or individual segments can be disabled. */
export const Disabled: Story = {
  render: () => ({
    props: {
      allItems: STATUS_ITEMS,
      partialItems: [
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month", disabled: true },
      ] as readonly SegmentedItem[],
      val1: "all",
      val2: "week",
    },
    template: `
      <div class="flex flex-col items-start gap-3">
        <fast-segmented-control [items]="allItems" [(value)]="val1" [disabled]="true" aria-label="Disabled filter" />
        <fast-segmented-control [items]="partialItems" [(value)]="val2" aria-label="Partially disabled period" />
      </div>
    `,
  }),
};

/** It is a radio group: Tab enters at the chosen option, and arrow keys, Home, and End move and select at once. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

/** A click chooses an option; the arrow keys move and select immediately in reading order. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const active = canvas.getByRole("radio", { name: "Active" });
    await userEvent.click(active);
    await expect(active).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard(readingKeys().next);
    const inactive = canvas.getByRole("radio", { name: "Inactive" });
    await expect(inactive).toHaveAttribute("aria-checked", "true");
    await expect(inactive).toHaveFocus();
  },
};

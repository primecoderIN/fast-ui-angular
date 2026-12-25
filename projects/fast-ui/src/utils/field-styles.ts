import { cva } from "class-variance-authority";

export const fieldRoot = /* @__PURE__ */ cva("group/field grid min-w-0 content-start", {
  variants: {
    orientation: {
      vertical: "grid-cols-[minmax(0,1fr)]",
      horizontal: "grid-cols-[260px_minmax(0,183px)] items-center",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export const fieldLabel = /* @__PURE__ */ cva("block data-[invalid]:text-error-text", {
  variants: {
    orientation: {
      vertical: "text-body-sm font-medium text-fg",
      horizontal: "text-body text-fg",
    },
    size: { small: "", medium: "", large: "" },
  },
  compoundVariants: [
    { orientation: "vertical", size: "small", className: "mb-1.5" },
    { orientation: "vertical", size: ["medium", "large"], className: "mb-1.75" },
  ],
  defaultVariants: { size: "medium", orientation: "vertical" },
});

export const fieldChoice =
  "inline-flex cursor-pointer items-center gap-2.5 text-body-sm font-normal text-fg-body data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled";

export const fieldControl = /* @__PURE__ */ cva(
  [
    "box-border flex w-full min-w-0 items-center gap-2 border border-line bg-surface text-start font-normal text-fg outline-none",
    "transition-[border-color,box-shadow] duration-150 ease-standard",
    "focus-within:border-primary-active focus-within:ring-3 focus-within:ring-primary/12",
    "has-[input[readonly]]:bg-subtle has-[textarea[readonly]]:bg-subtle",
    "data-[success]:border-success-solid data-[success]:ring-3 data-[success]:ring-success-solid/10",
    "data-[success]:focus-within:border-success-solid data-[success]:focus-within:ring-success-solid/20",
    "data-[invalid]:border-error-solid data-[invalid]:ring-3 data-[invalid]:ring-error-solid/8",
    "data-[invalid]:focus-within:border-error-solid data-[invalid]:focus-within:ring-error-solid/20",
    "data-[disabled]:cursor-not-allowed data-[disabled]:bg-subtle data-[disabled]:text-fg-secondary",
    "[&>svg]:size-4.25 [&>svg]:text-fg-tertiary data-[disabled]:[&>svg]:text-fg-disabled",
  ],
  {
    variants: {
      size: {
        small: "min-h-8 rounded-md px-3 text-caption",
        medium: "min-h-10.5 rounded-md px-3 text-body-sm",
        large: "min-h-11.5 rounded-tile px-3 text-body-sm",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

export const fieldInput =
  "m-0 min-w-0 flex-1 self-stretch appearance-none border-0 bg-transparent p-0 text-ellipsis outline-none placeholder:text-fg-tertiary disabled:cursor-not-allowed";

export const fieldChip =
  "box-border inline-flex max-w-full min-w-0 items-center gap-0.5 rounded-pill bg-subtle py-0.5 ps-2.5 pe-0.75 text-caption text-fg-body outline-none data-[highlighted]:bg-primary-light data-[highlighted]:text-primary-text focus-visible:ring-2 focus-visible:ring-focus data-[disabled]:text-fg-disabled";

export const fieldChipRemove =
  "inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-fg-secondary outline-none hover:bg-pressed hover:text-fg focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed [&_svg]:size-3";

export const fieldChipsBox = "h-auto flex-wrap gap-1.5 py-1.5 cursor-text";

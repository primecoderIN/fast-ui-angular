export const positioner = "z-1200 outline-none";

export const popup = [
  "fast-popup-enter box-border max-h-[min(80vh,calc(100dvh-1rem))] overflow-y-auto rounded-tile border border-line bg-surface p-1.5 text-fg-body shadow-md outline-none",
  "transition-[opacity,scale] duration-150 ease-standard motion-reduce:transition-none",
].join(" ");

export const item = [
  "box-border flex min-h-9.5 cursor-pointer select-none items-center gap-2.25 rounded-sm px-2.5 py-1.5 text-body-sm text-fg-body outline-none",
  "hover:bg-primary-light hover:text-primary-text focus-visible:bg-primary-light focus-visible:text-primary-text",
  "data-[highlighted]:bg-primary-light data-[highlighted]:text-primary-text",
  "data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-fg-disabled",
].join(" ");

export const indicator = "inline-flex w-4 shrink-0 items-center justify-center text-primary-text [&_svg]:size-4";

export const separator = "my-1 h-px bg-line";

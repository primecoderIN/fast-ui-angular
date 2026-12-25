import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = /* @__PURE__ */ extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display",
        "h1",
        "h2",
        "h3",
        "h4",
        "body-lg",
        "body",
        "body-sm",
        "caption",
        "tiny",
        "micro",
        "button",
        "label",
        "title",
        "dialog-title",
        "section",
        "figure",
      ],
      radius: ["pill", "check", "tile"],
      shadow: ["card", "modal", "up", "primary", "tile", "nav", "action"],
    },
  },
});

/** Merges class names and resolves Tailwind utility conflicts, with the caller's `className` winning last. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

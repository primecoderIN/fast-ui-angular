// Rewrites relative links inside docs/<name>.md so every guide renders cleanly as a Storybook Docs page:
// links to other guides open their Storybook Docs page, and links to repository files open on GitHub.

const REPOSITORY = "https://github.com/primecoderIN/fast-ui-angular";

/** Files in docs/ that map to top-level Storybook Docs pages instead of Guides/<topic>. */
const PAGES: Record<string, string> = {
  "design-principles.md": "introduction--docs",
  "components.md": "introduction--docs",
  "testing.md": "testing--docs",
};

/** Resolves a link inside docs/<name>.md for Storybook Docs rendering. */
export function guideLink(target: string): string {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return target;
  const url = new URL(target, "https://docs.invalid/docs/");
  const file = url.pathname.slice(1);
  if (/^docs\/[^/]+\.md$/.test(file)) {
    const name = file.slice("docs/".length);
    return `./?path=/docs/${PAGES[name] ?? `guides-${name.slice(0, -".md".length)}--docs`}${url.hash}`;
  }
  return `${REPOSITORY}/blob/master/${file}${url.hash}`;
}

/** Rewrites Markdown links outside fenced code blocks so relative guide and repo links navigate cleanly. */
export function rewriteGuideMarkdown(source: string): string {
  return source
    .split(/(^```[\s\S]*?^```)/gm)
    .map((part, index) =>
      index % 2 === 1 ? part : part.replace(/\]\(([^)\s]+)\)/g, (_, target: string) => `](${guideLink(target)})`),
    )
    .join("");
}

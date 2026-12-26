import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastCodeSnippetComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastCodeSnippetComponent> = {
  title: "Components/CodeSnippet",
  component: FastCodeSnippetComponent,
  decorators: [moduleMetadata({ imports: [FastCodeSnippetComponent] })],
  args: {
    code: "npm install @primecoderin/fast-ui-angular @angular/cdk",
    language: "bash",
    variant: "block",
    copyable: true,
    labels: { copy: "Copy code", copied: "Copied" },
    copiedDuration: 400,
  },
  argTypes: {
    variant: { control: "select", options: ["block", "inline"] },
    copyable: { control: "boolean" },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-120">
        <fast-code-snippet
          [code]="code"
          [language]="language"
          [variant]="variant"
          [copyable]="copyable"
          [labels]="labels"
          [copiedDuration]="copiedDuration"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCodeSnippetComponent>;

/** Single-line command block with one-click copy button and screen-reader confirmation. */
export const Playground: Story = {};

/** Several lines preserve their line breaks; a line wider than the box scrolls horizontally and takes keyboard focus. */
export const MultiLine: Story = {
  args: {
    language: "ts",
    code: `import { provideFastUi } from "@primecoderin/fast-ui-angular";\n\nexport const appConfig = {\n  providers: [provideFastUi({ themeMode: "light", direction: "ltr" })],\n};`,
  },
};

/** Setting `copyable` to `false` hides the copy button. */
export const WithoutCopy: Story = {
  args: { copyable: false },
};

/** `variant="inline"` renders an inline `<code>` chip inside prose, with or without a copy button. */
export const Inline: Story = {
  args: { variant: "inline", code: "createTheme()", copyable: false },
  render: (args) => ({
    props: args,
    template: `
      <p class="m-0 text-body-sm text-fg-body">
        Call
        <fast-code-snippet [code]="code" [variant]="variant" [copyable]="copyable" />
        once, at module level.
      </p>
    `,
  }),
};

/** Tab moves to the `<pre>` region so wide snippets scroll with arrow keys, then moves to the copy button. */
export const Keyboard: Story = {
  ...keyboardFocus("pre"),
};

/** Clicking the copy button writes to the clipboard, announces "Copied", and reverts after `copiedDuration`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const originalDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    const writeText = fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Copy code" }));
      await expect(writeText).toHaveBeenCalledWith(args.code);
      await expect(await canvas.findByRole("button", { name: "Copied" })).toBeVisible();
      await waitFor(() => expect(canvas.getByRole("button", { name: "Copy code" })).toBeVisible());
    } finally {
      if (originalDescriptor) Object.defineProperty(navigator, "clipboard", originalDescriptor);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  },
};

/**
 * On an insecure (`http`) page the browser exposes no `navigator.clipboard`: clicking the copy button
 * copies nothing, announces nothing, and throws nothing.
 */
export const WithoutClipboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const originalDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Copy code" }));
      await expect(canvas.getByRole("button", { name: "Copy code" })).toBeVisible();
      await expect(canvasElement.querySelector("[role='status']")).toHaveTextContent("");
    } finally {
      if (originalDescriptor) Object.defineProperty(navigator, "clipboard", originalDescriptor);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  },
};

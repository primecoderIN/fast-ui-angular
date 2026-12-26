import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastSeparatorComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSeparatorComponent> = {
  title: "Components/Separator",
  component: FastSeparatorComponent,
  decorators: [moduleMetadata({ imports: [FastSeparatorComponent] })],
  args: {
    orientation: "horizontal",
    tone: "default",
    decorative: false,
    label: undefined,
  },
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"] },
    tone: { control: "select", options: ["default", "strong"] },
    decorative: { control: "boolean" },
    label: { control: "text" },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="flex w-full max-w-90 flex-col gap-3 text-body-sm text-fg-body">
        <span>Above</span>
        <fast-separator
          [orientation]="orientation"
          [tone]="tone"
          [decorative]="decorative"
          [label]="label"
        />
        <span>Below</span>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSeparatorComponent>;

/** Horizontal semantic divider separating stacked sections. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  },
};

/** A vertical rule fills the height of the row it sits in. */
export const Vertical: Story = {
  args: { orientation: "vertical", decorative: false },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="flex h-8 items-center gap-3 text-body-sm text-fg-body">
        <span>Edit</span>
        <fast-separator [orientation]="orientation" [tone]="tone" [decorative]="decorative" />
        <span>Share</span>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
};

/** Higher-contrast rule using `--fast-line-strong` for dense toolbars or prominent section breaks. */
export const Strong: Story = {
  args: { tone: "strong" },
};

/** Horizontal divider with a centred caption label, such as an authentication method split. */
export const WithLabel: Story = {
  args: { label: "Or continue with" },
};

/** Purely visual separator (`decorative: true`, the component default) renders `role="none"` so screen readers skip it. */
export const Decorative: Story = {
  args: { decorative: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("separator")).not.toBeInTheDocument();
  },
};

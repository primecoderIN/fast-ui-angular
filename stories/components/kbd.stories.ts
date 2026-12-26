import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastKbdComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastKbdComponent> = {
  title: "Components/Kbd",
  component: FastKbdComponent,
  decorators: [moduleMetadata({ imports: [FastKbdComponent] })],
  args: { keys: undefined },
  render: (args) => ({
    props: args,
    template: `<fast-kbd [keys]="keys">Esc</fast-kbd>`,
  }),
};

export default meta;
type Story = StoryObj<FastKbdComponent>;

/** Renders a semantic `<kbd>` element so assistive technologies announce it as a keyboard input. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Esc").tagName).toBe("KBD");
  },
};

/** A shortcut combination uses one key cap per key inside running prose. */
export const InText: Story = {
  render: () => ({
    template: `
      <p class="m-0 text-body-sm text-fg-body">
        Press <fast-kbd>Ctrl</fast-kbd> + <fast-kbd>K</fast-kbd> to search, or <fast-kbd>Esc</fast-kbd> to close.
      </p>
    `,
  }),
};

/** Passing a `keys` array renders a multi-key chord as individual `<kbd>` caps with consistent spacing. */
export const KeySequence: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-kbd [keys]="['⌘', 'K']" />
        <fast-kbd [keys]="['Ctrl', 'Shift', 'P']" />
        <fast-kbd [keys]="['Ctrl', 'S']" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const label of ["⌘", "K", "Shift", "P", "S"]) {
      await expect(canvas.getByText(label).tagName).toBe("KBD");
    }
  },
};

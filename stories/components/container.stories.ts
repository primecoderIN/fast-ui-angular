import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect } from "storybook/test";
import { FastContainerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastContainerComponent> = {
  title: "Components/Container",
  component: FastContainerComponent,
  decorators: [moduleMetadata({ imports: [FastContainerComponent] })],
  parameters: { layout: "fullscreen" },
  args: { size: "default" },
  argTypes: {
    size: { control: "select", options: ["narrow", "default", "wide", "full"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-container [size]="size">
        <div class="rounded-md bg-primary-light p-4 text-body-sm text-primary-text">Page content</div>
      </fast-container>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastContainerComponent>;

/** Centred, no wider than 1200px (`--fast-container-max`), with horizontal breathing room at both edges. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const container = canvasElement.querySelector<HTMLElement>("fast-container > div");
    await expect(container).not.toBeNull();
    await expect(getComputedStyle(container!).maxWidth).toBe("1200px");
    await expect(["16px", "24px"]).toContain(getComputedStyle(container!).paddingInlineStart);
  },
};

/** `narrow` caps line length at 720px, ideal for reading and focused forms. */
export const Narrow: Story = {
  args: { size: "narrow" },
  play: async ({ canvasElement }) => {
    const container = canvasElement.querySelector<HTMLElement>("fast-container > div");
    await expect(container).not.toBeNull();
    await expect(getComputedStyle(container!).maxWidth).toBe("720px");
  },
};

/** `wide` expands up to 1440px for dense dashboards and multi-column workspaces. */
export const Wide: Story = {
  args: { size: "wide" },
};

/** `full` removes the maximum width cap while keeping responsive horizontal padding. */
export const Full: Story = {
  args: { size: "full" },
};

/** All four container widths stacked for visual comparison. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-3 py-4">
        <fast-container size="narrow">
          <div class="rounded-md border border-line bg-subtle py-3 text-center text-caption text-fg-secondary">narrow (720px)</div>
        </fast-container>
        <fast-container size="default">
          <div class="rounded-md border border-line bg-subtle py-3 text-center text-caption text-fg-secondary">default (1200px)</div>
        </fast-container>
        <fast-container size="wide">
          <div class="rounded-md border border-line bg-subtle py-3 text-center text-caption text-fg-secondary">wide (1440px)</div>
        </fast-container>
        <fast-container size="full">
          <div class="rounded-md border border-line bg-subtle py-3 text-center text-caption text-fg-secondary">full (none)</div>
        </fast-container>
      </div>
    `,
  }),
};

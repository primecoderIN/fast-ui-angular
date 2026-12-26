import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { CircleAlert, FolderKanban } from "lucide";
import { expect, within } from "storybook/test";
import { FastButtonComponent, FastEmptyStateComponent, type ToneName } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastEmptyStateComponent> = {
  title: "Patterns/EmptyState",
  component: FastEmptyStateComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastEmptyStateComponent] })],
  args: {
    title: "No projects yet",
    description: "Projects you create or are added to show here.",
    tone: "neutral",
    variant: "page",
    announce: "polite",
    compact: false,
  },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "info", "success", "warning", "error", "pending", "reserved"] satisfies ToneName[],
    },
    variant: { control: "select", options: ["page", "inline"] },
    announce: { control: "select", options: ["none", "polite", "assertive"] },
  },
  render: (args) => ({
    props: { ...args, folderIcon: FolderKanban },
    template: `
      <fast-empty-state
        [title]="title"
        [description]="description"
        [icon]="folderIcon"
        [tone]="tone"
        [variant]="variant"
        [announce]="announce"
        [compact]="compact"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastEmptyStateComponent>;

/** Full-page or card empty placeholder with a semantic state icon, heading, description, and optional live announcement. */
export const Playground: Story = {};

/** `variant="inline"` uses tighter padding and a smaller icon tile to replace an empty table or list body. */
export const Inline: Story = {
  args: {
    variant: "inline",
    title: "No projects match",
    description: "Try another search or clear the filters.",
  },
};

/** `compact` narrows vertical rhythm for tight sidebars, popovers, or dashboard widgets. */
export const Compact: Story = {
  args: {
    compact: true,
    title: "No webhooks configured",
    description: "Add an HTTPS endpoint to stream real-time deployment events.",
  },
};

/** Projected action buttons sit centred beneath the description for immediate recovery or creation. */
export const WithAction: Story = {
  render: (args) => ({
    props: { ...args, folderIcon: FolderKanban },
    template: `
      <fast-empty-state
        [title]="title"
        [description]="description"
        [icon]="folderIcon"
        [variant]="variant"
        [announce]="announce"
      >
        <fast-button variant="secondary">Clear filters</fast-button>
      </fast-empty-state>
    `,
  }),
};

/** `announce="assertive"` paired with `tone="error"` announces load failures immediately as `role="alert"`. */
export const Failure: Story = {
  render: () => ({
    props: { alertIcon: CircleAlert },
    template: `
      <fast-empty-state
        title="The projects could not be loaded"
        tone="error"
        [icon]="alertIcon"
        announce="assertive"
      />
    `,
  }),
};

/** Tab reaches projected recovery actions cleanly inside the empty-state container. */
export const Keyboard: Story = {
  ...WithAction,
  ...keyboardFocus("button"),
};

/** Verifies `announce="polite"` renders `role="status"` while `announce="assertive"` renders `role="alert"`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: { folderIcon: FolderKanban, alertIcon: CircleAlert },
    template: `
      <div class="flex flex-col gap-4">
        <fast-empty-state
          title="No projects yet"
          description="Projects you create or are added to show here."
          [icon]="folderIcon"
          announce="polite"
        />
        <fast-empty-state
          title="The projects could not be loaded"
          tone="error"
          [icon]="alertIcon"
          announce="assertive"
        />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("No projects yet");
    await expect(canvas.getByRole("alert")).toHaveTextContent("The projects could not be loaded");
  },
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastAvatarGroupComponent, type AvatarGroupItem, type AvatarSize } from "@primecoderin/fast-ui-angular";

const TEAM: readonly AvatarGroupItem[] = [
  { id: "1", name: "Ada Lovelace" },
  { id: "2", name: "Grace Hopper" },
  { id: "3", name: "Linus Torvalds" },
  { id: "4", name: "Margaret Hamilton" },
  { id: "5", name: "Alan Turing" },
  { id: "6", name: "Katherine Johnson" },
];

const SIZES: readonly AvatarSize[] = ["small", "medium", "large", "xlarge"];

const meta: Meta<FastAvatarGroupComponent> = {
  title: "Components/AvatarGroup",
  component: FastAvatarGroupComponent,
  decorators: [moduleMetadata({ imports: [FastAvatarGroupComponent] })],
  args: {
    items: TEAM,
    max: 4,
    size: "medium",
    tone: "solid",
    ariaLabel: "6 team members",
    overflowLabel: (count: number) => `${String(count)} more members`,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large", "xlarge"] },
    tone: { control: "select", options: ["solid", "soft"] },
    max: { control: { type: "number", min: 1, max: 10, step: 1 } },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-avatar-group
        [items]="items"
        [max]="max"
        [size]="size"
        [tone]="tone"
        [aria-label]="ariaLabelText"
        [overflowLabel]="overflowLabel"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAvatarGroupComponent>;

/** Overlapping avatars with a `+N` counter when the list exceeds `max`. */
export const Playground: Story = {};

/** Every `Avatar` diameter is supported and scales the overlap and counter to match. */
export const Sizes: Story = {
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel, sizes: SIZES },
    template: `
      <div class="flex flex-col gap-4">
        @for (s of sizes; track s) {
          <fast-avatar-group
            [items]="items"
            [max]="max"
            [tone]="tone"
            [size]="s"
            [aria-label]="ariaLabelText"
            [overflowLabel]="overflowLabel"
          />
        }
      </div>
    `,
  }),
};

/** Soft tone for quieter lists; individual items can also override the group tone. */
export const SoftTone: Story = {
  args: { tone: "soft" },
};

/** When `items.length <= max`, no overflow counter is rendered. */
export const NoOverflow: Story = {
  args: { items: TEAM.slice(0, 3), max: 4, ariaLabel: "3 team members" },
};

/** Verifies visible slice count, `+N` overflow badge, and accessible group/overflow labels. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel, reviewers: TEAM.slice(0, 2) },
    template: `
      <div class="flex flex-col gap-4">
        <fast-avatar-group
          [items]="items"
          [max]="max"
          [size]="size"
          [tone]="tone"
          [aria-label]="ariaLabelText"
          [overflowLabel]="overflowLabel"
        />
        <fast-avatar-group [items]="reviewers" [max]="4" aria-label="2 reviewers" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const full = canvas.getByRole("group", { name: "6 team members" });
    await expect(full).toHaveTextContent("+2");
    await expect(full).toHaveTextContent("2 more members");

    const small = canvas.getByRole("group", { name: "2 reviewers" });
    await expect(small).not.toHaveTextContent("+");
  },
};

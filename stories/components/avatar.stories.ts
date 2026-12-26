import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastAvatarComponent, type AvatarSize } from "@primecoderin/fast-ui-angular";

const SIZES: readonly AvatarSize[] = ["small", "medium", "large", "xlarge"];

const SAMPLE_AVATAR_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%230d9488'/%3E%3Ccircle cx='40' cy='30' r='14' fill='%23ffffff' fill-opacity='0.9'/%3E%3Cpath d='M16 72c4-14 14-22 24-22s20 8 24 22' fill='%23ffffff' fill-opacity='0.9'/%3E%3C/svg%3E";

const meta: Meta<FastAvatarComponent> = {
  title: "Components/Avatar",
  component: FastAvatarComponent,
  decorators: [moduleMetadata({ imports: [FastAvatarComponent] })],
  args: { name: "Jane Ann Doe", size: "medium", tone: "solid", shape: "circle", src: undefined, alt: undefined },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large", "xlarge"] },
    tone: { control: "select", options: ["solid", "soft"] },
    shape: { control: "select", options: ["circle", "rounded"] },
  },
  render: (args) => ({
    props: args,
    template: `<fast-avatar [name]="name" [size]="size" [tone]="tone" [shape]="shape" [src]="src" [alt]="alt" />`,
  }),
};

export default meta;
type Story = StoryObj<FastAvatarComponent>;

/** The initials are the first letters of the first and last words of the name: "Jane Ann Doe" is JD. */
export const Playground: Story = {};

/** Four diameter tokens from compact 28px (`small`) to 56px (`xlarge`). */
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: SIZES },
    template: `
      <div class="flex items-end gap-3">
        @for (s of sizes; track s) {
          <fast-avatar [name]="name" [tone]="tone" [shape]="shape" [size]="s" />
        }
      </div>
    `,
  }),
};

/** Solid uses the primary fill with contrasting initials; soft is the quieter list avatar with tinted background. */
export const Tones: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div class="flex items-center gap-3">
        <fast-avatar [name]="name" [size]="size" tone="solid" />
        <fast-avatar [name]="name" [size]="size" tone="soft" />
      </div>
    `,
  }),
};

/** Circle is the default for people; rounded fits workspaces, teams, and organisations. */
export const Shapes: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div class="flex items-center gap-3">
        <fast-avatar [name]="name" [size]="size" [tone]="tone" shape="circle" />
        <fast-avatar [name]="name" [size]="size" [tone]="tone" shape="rounded" />
      </div>
    `,
  }),
};

/** Without a name the avatar falls back to a generic person icon. */
export const NoName: Story = {
  args: { name: "" },
};

/** Displays a portrait image when `src` is provided, falling back to initials if loading fails. */
export const WithImage: Story = {
  render: () => ({
    props: { avatarSrc: SAMPLE_AVATAR_SVG },
    template: `
      <div class="flex items-center gap-3">
        <fast-avatar name="Jane Ann Doe" [src]="avatarSrc" size="large" />
        <fast-avatar name="Jane Ann Doe" [src]="avatarSrc" size="large" shape="rounded" />
      </div>
    `,
  }),
};

/** Each name beside the initials it produces, used by the `Initials` play verification below. */
const NAMES = [
  ["Jane Ann Doe", "JD"],
  ["  jane   doe  ", "JD"],
  ["Prince", "P"],
  ["élodie martin", "ÉM"],
] as const;

/**
 * The initials are the first letters of the first and last words, upper-cased, with extra whitespace ignored.
 * Named avatars expose `role="img"` with the person's name; unnamed avatars are decorative (`aria-hidden="true"`).
 */
export const Initials: Story = {
  tags: ["!autodocs"],
  render: (args) => ({
    props: { ...args, entries: NAMES },
    template: `
      <ul class="m-0 flex list-none flex-col gap-2 p-0">
        @for (entry of entries; track entry[0]) {
          <li class="flex items-center gap-3 text-body-sm text-fg">
            <fast-avatar [name]="entry[0]" [size]="size" [tone]="tone" />
            {{ entry[0].trim() }}
          </li>
        }
        <li class="flex items-center gap-3 text-body-sm text-fg">
          <fast-avatar name="" [size]="size" [tone]="tone" />
          No name
        </li>
      </ul>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole("listitem");
    for (const [index, [, initials]] of NAMES.entries()) {
      const avatar = items[index]?.querySelector("[role='img']");
      await expect(avatar).toHaveTextContent(new RegExp(`^${initials}$`));
    }
    const generic = items[NAMES.length]?.querySelector("[aria-hidden='true']");
    await expect(generic?.querySelector("svg")).not.toBeNull();
  },
};

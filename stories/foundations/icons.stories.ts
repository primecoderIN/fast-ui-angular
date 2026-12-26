import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FAST_ICONS, FastIconComponent, type FastIconName } from "@primecoderin/fast-ui-angular";

/** All icons in the shared registry. */
const ICON_ENTRIES = (Object.keys(FAST_ICONS) as FastIconName[]).map((name) => ({
  name,
  node: FAST_ICONS[name],
}));

const meta: Meta = {
  title: "Foundations/Icons",
  decorators: [moduleMetadata({ imports: [FastIconComponent] })],
  parameters: {
    docs: {
      description: {
        component: [
          "Icons are [lucide](https://lucide.dev/icons) line icons rendered via `<fast-icon>` at a 1.5px stroke.",
          'Decorative icons default to `aria-hidden="true"`; an icon-only button requires an `aria-label`.',
          "\n\n`FAST_ICONS` maps one semantic icon to each interface concept so every screen stays consistent:",
          'prefer `[icon]="FAST_ICONS.search"` (or `icon="search"`) before importing a Lucide icon directly.',
          "Lucide icons do not auto-mirror in right to left: flip directional arrows with `rtl:-scale-x-100`.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Every semantic icon registered in `FAST_ICONS`, rendered via `<fast-icon>` at 24px. */
export const Registry: Story = {
  render: () => ({
    props: { icons: ICON_ENTRIES },
    template: `
      <ul class="m-0 grid list-none grid-cols-3 gap-3 rounded-lg border border-line bg-surface p-5 text-fg sm:grid-cols-6">
        @for (item of icons; track item.name) {
          <li class="flex flex-col items-center gap-2 rounded-md p-3 hover:bg-subtle">
            <fast-icon [icon]="item.node" className="size-6 text-fg-body" />
            <code class="text-caption text-fg-secondary">{{ item.name }}</code>
          </li>
        }
      </ul>
    `,
  }),
};

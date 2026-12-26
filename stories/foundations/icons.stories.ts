import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FAST_ICONS, FastIconComponent, type FastIconName } from "@primecoderin/fast-ui-angular";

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
        component:
          "Icons are Lucide line icons rendered via `<fast-icon>` at a 1.5px stroke. `FAST_ICONS` maps semantic interface concepts to one consistent Lucide icon across the design system. Flip directional icons in RTL with `rtl:-scale-x-100`.",
      },
      canvas: { sourceState: "none" },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Registry: Story = {
  render: () => ({
    props: { icons: ICON_ENTRIES },
    template: `
      <ul class="grid grid-cols-3 gap-3 rounded-lg border border-line bg-surface p-5 text-fg sm:grid-cols-6">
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

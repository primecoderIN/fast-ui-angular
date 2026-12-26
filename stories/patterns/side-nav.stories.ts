import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Home, Layers, Settings, Users } from "lucide";
import { FastSideNavComponent } from "@primecoderin/fast-ui-angular";

const SECTIONS = [
  {
    id: "main",
    label: "Workspace",
    items: [
      { id: "home", label: "Overview", icon: Home },
      {
        id: "components",
        label: "Components",
        icon: Layers,
        badge: "166",
        children: [
          { id: "comp-inputs", label: "Inputs & Pickers" },
          { id: "comp-overlays", label: "Overlays & Menus" },
        ],
      },
      { id: "team", label: "Members", icon: Users },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const meta: Meta<FastSideNavComponent> = {
  title: "Patterns/SideNav",
  component: FastSideNavComponent,
  decorators: [moduleMetadata({ imports: [FastSideNavComponent] })],
  args: { sections: SECTIONS, activeId: "comp-inputs" },
  render: (args) => ({
    props: args,
    template: `<div class="w-64 rounded-lg border border-line bg-surface"><fast-side-nav [sections]="sections" [(activeId)]="activeId" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastSideNavComponent>;

export const Playground: Story = {};

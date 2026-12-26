import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Home, Layers, Settings, Users } from "lucide";
import { FastAppShellComponent, FastCardComponent, FastSideNavComponent } from "@primecoderin/fast-ui-angular";

const SECTIONS = [
  {
    id: "main",
    label: "Workspace",
    items: [
      { id: "home", label: "Overview", icon: Home },
      { id: "components", label: "Components", icon: Layers, badge: "166" },
      { id: "team", label: "Members", icon: Users },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const meta: Meta<FastAppShellComponent> = {
  title: "Patterns/AppShell",
  component: FastAppShellComponent,
  decorators: [moduleMetadata({ imports: [FastAppShellComponent, FastCardComponent, FastSideNavComponent] })],
  render: () => ({
    props: { sections: SECTIONS, active: "home" },
    template: `
      <fast-app-shell className="h-72 overflow-hidden rounded-lg border border-line">
        <div slot="header" class="text-body-sm font-semibold text-fg">Acme Workspace</div>
        <fast-side-nav slot="sidenav" [sections]="sections" [(activeId)]="active" />
        <fast-card padding="medium" variant="subtle">
          <p class="m-0 text-body-sm text-fg-secondary">Active route: <strong class="text-fg">{{ active }}</strong></p>
        </fast-card>
      </fast-app-shell>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAppShellComponent>;

export const Playground: Story = {};

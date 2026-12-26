import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Copy, Trash2 } from "lucide";
import {
  FastButtonComponent,
  FastMenuCheckboxItemComponent,
  FastMenuComponent,
  FastMenuGroupComponent,
  FastMenuItemComponent,
  FastMenuLinkItemComponent,
  FastMenuRadioGroupComponent,
  FastMenuRadioItemComponent,
  FastMenuSeparatorComponent,
  FastMenuSubmenuComponent,
} from "@primecoderin/fast-ui-angular";

const meta: Meta<FastMenuComponent> = {
  title: "Components/Menu",
  component: FastMenuComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastButtonComponent,
        FastMenuComponent,
        FastMenuItemComponent,
        FastMenuCheckboxItemComponent,
        FastMenuRadioGroupComponent,
        FastMenuRadioItemComponent,
        FastMenuGroupComponent,
        FastMenuSeparatorComponent,
        FastMenuSubmenuComponent,
        FastMenuLinkItemComponent,
      ],
    }),
  ],
  render: () => ({
    props: { copyIcon: Copy, trashIcon: Trash2, showGrid: true, density: "comfortable" },
    template: `
      <fast-menu aria-label="Workspace actions">
        <fast-button slot="trigger" variant="secondary">Actions menu</fast-button>
        <fast-menu-group label="Actions">
          <fast-menu-item [icon]="copyIcon" shortcut="Ctrl+C">Duplicate</fast-menu-item>
          <fast-menu-checkbox-item [(checked)]="showGrid">Show grid</fast-menu-checkbox-item>
          <fast-menu-submenu label="Export as">
            <fast-menu-item>JSON tokens</fast-menu-item>
            <fast-menu-item>CSS variables</fast-menu-item>
          </fast-menu-submenu>
          <fast-menu-link-item href="https://angular.dev" [external]="true">Angular Docs</fast-menu-link-item>
        </fast-menu-group>
        <fast-menu-separator />
        <fast-menu-radio-group [(value)]="density">
          <fast-menu-radio-item value="compact">Compact</fast-menu-radio-item>
          <fast-menu-radio-item value="comfortable">Comfortable</fast-menu-radio-item>
        </fast-menu-radio-group>
        <fast-menu-separator />
        <fast-menu-item [icon]="trashIcon" [destructive]="true">Archive</fast-menu-item>
      </fast-menu>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMenuComponent>;

export const Playground: Story = {};

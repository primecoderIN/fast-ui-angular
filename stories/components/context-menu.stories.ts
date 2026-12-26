import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import {
  FastContextMenuComponent,
  FastMenuItemComponent,
  FastMenuSeparatorComponent,
} from "@primecoderin/fast-ui-angular";

const meta: Meta<FastContextMenuComponent> = {
  title: "Components/ContextMenu",
  component: FastContextMenuComponent,
  decorators: [
    moduleMetadata({ imports: [FastContextMenuComponent, FastMenuItemComponent, FastMenuSeparatorComponent] }),
  ],
  render: () => ({
    template: `
      <fast-context-menu>
        <div class="max-w-md rounded-lg border border-dashed border-line-strong bg-faint p-8 text-center text-body-sm text-fg-secondary">
          Right-click inside this region to open the context menu.
        </div>
        <div slot="menu">
          <fast-menu-item>Inspect tokens</fast-menu-item>
          <fast-menu-item>Copy selector</fast-menu-item>
          <fast-menu-separator />
          <fast-menu-item [destructive]="true">Remove element</fast-menu-item>
        </div>
      </fast-context-menu>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastContextMenuComponent>;

export const Playground: Story = {};

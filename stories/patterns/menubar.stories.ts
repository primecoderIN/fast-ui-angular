import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastMenubarComponent, FastMenubarMenuComponent, FastMenuItemComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastMenubarComponent> = {
  title: "Patterns/Menubar",
  component: FastMenubarComponent,
  decorators: [moduleMetadata({ imports: [FastMenubarComponent, FastMenubarMenuComponent, FastMenuItemComponent] })],
  render: () => ({
    template: `
      <fast-menubar aria-label="Application menu">
        <fast-menubar-menu label="File">
          <fast-menu-item>New</fast-menu-item>
          <fast-menu-item>Open</fast-menu-item>
          <fast-menu-item>Save</fast-menu-item>
        </fast-menubar-menu>
        <fast-menubar-menu label="Edit">
          <fast-menu-item>Undo</fast-menu-item>
          <fast-menu-item>Redo</fast-menu-item>
        </fast-menubar-menu>
        <fast-menubar-menu label="View">
          <fast-menu-item>Zoom 100%</fast-menu-item>
          <fast-menu-item>Full screen</fast-menu-item>
        </fast-menubar-menu>
      </fast-menubar>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMenubarComponent>;

export const Playground: Story = {};

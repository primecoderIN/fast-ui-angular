import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastDrawerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastDrawerComponent> = {
  title: "Patterns/Drawer",
  component: FastDrawerComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastDrawerComponent] })],
  args: { open: false, title: "Inspector Drawer", description: "Slide-over panel supporting logical RTL edges." },
  render: (args) => ({
    props: args,
    template: `
      <fast-button variant="secondary" (clicked)="open = true">Open drawer</fast-button>
      <fast-drawer [(open)]="open" [title]="title" [description]="description">
        <p class="m-0 text-body-sm text-fg-body">Use drawers for secondary forms without losing scroll context.</p>
      </fast-drawer>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDrawerComponent>;

export const Playground: Story = {};

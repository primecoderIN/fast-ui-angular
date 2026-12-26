import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastDialogComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastDialogComponent> = {
  title: "Patterns/Dialog",
  component: FastDialogComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastDialogComponent] })],
  args: { open: false, title: "Confirm token release", description: "Publishes updated theme JSON to all tenants." },
  render: (args) => ({
    props: args,
    template: `
      <fast-button variant="primary" (clicked)="open = true">Open dialog</fast-button>
      <fast-dialog [(open)]="open" [title]="title" [description]="description">
        <p class="m-0 text-body-sm text-fg-body">Every active tenant inherits updated spacing and colour ramps.</p>
        <div slot="actions" class="flex gap-2">
          <fast-button variant="secondary" (clicked)="open = false">Cancel</fast-button>
          <fast-button variant="primary" (clicked)="open = false">Release</fast-button>
        </div>
      </fast-dialog>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDialogComponent>;

export const Playground: Story = {};

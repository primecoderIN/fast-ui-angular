import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastLoadingOverlayComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastLoadingOverlayComponent> = {
  title: "Patterns/LoadingOverlay",
  component: FastLoadingOverlayComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastLoadingOverlayComponent] })],
  args: { visible: true, label: "Updating workspace..." },
  render: (args) => ({
    props: args,
    template: `
      <div class="relative max-w-md rounded-lg border border-line bg-surface p-8">
        <div class="flex items-center justify-between gap-4">
          <span class="text-body-sm text-fg">Scoped panel content</span>
          <fast-button size="small" variant="secondary" (clicked)="visible = !visible">Toggle</fast-button>
        </div>
        <fast-loading-overlay [visible]="visible" [label]="label" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastLoadingOverlayComponent>;

export const Playground: Story = {};

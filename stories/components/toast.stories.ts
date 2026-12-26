import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import {
  FastAppToasterComponent,
  FastButtonComponent,
  FastDesignSystemProviderComponent,
  FastUiToastService,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "sb-toast-demo",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-2">
      <fast-button variant="primary" (clicked)="toast.success('Changes saved successfully.')">Success</fast-button>
      <fast-button variant="secondary" (clicked)="toast.info('Sync started in background.')">Info</fast-button>
      <fast-button variant="secondary" (clicked)="toast.warning('Quota is at 85%.')">Warning</fast-button>
      <fast-button variant="destructive" (clicked)="toast.error('Server did not respond.')">Error</fast-button>
    </div>
  `,
})
class ToastDemo {
  readonly toast = inject(FastUiToastService);
}

const meta: Meta<FastAppToasterComponent> = {
  title: "Components/Toast",
  component: FastAppToasterComponent,
  decorators: [moduleMetadata({ imports: [ToastDemo, FastDesignSystemProviderComponent] })],
  render: () => ({ template: `<sb-toast-demo />` }),
  parameters: {
    docs: {
      description: {
        component:
          "`FastDesignSystemProviderComponent` hosts `<fast-app-toaster>` automatically. Inject `FastUiToastService` (or call `injectAppToast()` from `/signals`) anywhere in the application to enqueue accessible notifications.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<FastAppToasterComponent>;

export const Playground: Story = {};

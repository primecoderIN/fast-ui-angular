import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastButtonComponent, FastCardComponent, FastLoadingOverlayComponent } from "@primecoderin/fast-ui-angular";

@Component({
  selector: "sb-loading-overlay-interactions",
  imports: [FastButtonComponent, FastCardComponent, FastLoadingOverlayComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-120 flex-col gap-4">
      <div>
        <fast-button variant="secondary" size="small" (clicked)="loading.set(!loading())">
          {{ loading() ? "Stop loading" : "Start loading" }}
        </fast-button>
      </div>
      <fast-loading-overlay [loading]="loading()" label="Refreshing summary" [showLabel]="true" className="rounded-lg">
        <fast-card>
          <p class="m-0 text-body-sm font-semibold text-fg">Summary</p>
          <div class="flex items-center justify-between gap-4">
            <span class="text-body-sm text-fg-secondary">Clicks: {{ clicks() }}</span>
            <fast-button variant="primary" size="small" (clicked)="clicks.set(clicks() + 1)">Run action</fast-button>
          </div>
        </fast-card>
      </fast-loading-overlay>
    </div>
  `,
})
class LoadingOverlayInteractionsHostComponent {
  protected readonly loading = signal(true);
  protected readonly clicks = signal(0);
}

const meta: Meta<FastLoadingOverlayComponent> = {
  title: "Patterns/LoadingOverlay",
  component: FastLoadingOverlayComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastButtonComponent,
        FastCardComponent,
        FastLoadingOverlayComponent,
        LoadingOverlayInteractionsHostComponent,
      ],
    }),
  ],
  args: {
    loading: true,
    label: "Refreshing invoices",
    showLabel: false,
    blur: false,
    size: "large",
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-loading-overlay
        [loading]="loading"
        [label]="label"
        [showLabel]="showLabel"
        [blur]="blur"
        [size]="size"
        className="max-w-120 rounded-lg"
      >
        <fast-card>
          <div>
            <p class="m-0 text-body-sm font-semibold text-fg">Recent invoices</p>
            <p class="m-0 text-caption text-fg-secondary">Updated a few moments ago</p>
          </div>
          <div class="flex flex-col gap-3 text-body-sm text-fg-secondary">
            <p class="m-0">INV-2041 — Northwind Ltd — $1,420.00</p>
            <p class="m-0">INV-2042 — Contoso Studio — $840.00</p>
            <div>
              <fast-button variant="secondary" size="small">Download CSV</fast-button>
            </div>
          </div>
        </fast-card>
      </fast-loading-overlay>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastLoadingOverlayComponent>;

/** Covers a scoped content region with a translucent veil and spinner while marking covered controls `inert`. */
export const Playground: Story = {};

/** `showLabel` displays the status text visibly beneath the spinner in addition to announcing it via `role="status"`. */
export const WithVisibleLabel: Story = {
  args: { showLabel: true, label: "Calculating totals..." },
};

/** `blur` softens underlying text and controls with a backdrop blur while data refreshes. */
export const Blurred: Story = {
  args: { blur: true, showLabel: true, label: "Syncing records" },
};

/** Small, medium, and large spinner sizes matching compact cards through full dashboard panels. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
        <fast-loading-overlay [loading]="true" size="small" label="Small" [showLabel]="true" className="rounded-lg">
          <fast-card><p class="m-0 py-6 text-caption text-fg-secondary">Small spinner</p></fast-card>
        </fast-loading-overlay>
        <fast-loading-overlay [loading]="true" size="medium" label="Medium" [showLabel]="true" className="rounded-lg">
          <fast-card><p class="m-0 py-6 text-caption text-fg-secondary">Medium spinner</p></fast-card>
        </fast-loading-overlay>
        <fast-loading-overlay [loading]="true" size="large" label="Large" [showLabel]="true" className="rounded-lg">
          <fast-card><p class="m-0 py-6 text-caption text-fg-secondary">Large spinner</p></fast-card>
        </fast-loading-overlay>
      </div>
    `,
  }),
};

/**
 * Toggling `loading` sets `aria-busy` and marks covered controls `inert` so focus and clicks cannot penetrate the veil,
 * then restores full interactivity once loading finishes.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-loading-overlay-interactions />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Refreshing summary");

    const innerButton = canvas.getByRole("button", { name: "Run action" });
    const inertWrapper = innerButton.closest("[inert]");
    await expect(inertWrapper).not.toBeNull();
    await expect(inertWrapper?.parentElement).toHaveAttribute("aria-busy", "true");
    innerButton.focus();
    await expect(innerButton).not.toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Stop loading" }));
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
    await expect(innerButton.closest("[inert]")).toBeNull();
    await expect(inertWrapper?.parentElement).not.toHaveAttribute("aria-busy");

    await userEvent.click(innerButton);
    await expect(canvas.getByText("Clicks: 1")).toBeVisible();
  },
};

import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent, FastSpinnerComponent } from "@primecoderin/fast-ui-angular";

@Component({
  selector: "story-spinner-live",
  imports: [FastButtonComponent, FastSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3">
      <fast-button variant="secondary" (clicked)="isLoading.set(true)">Load results</fast-button>
      @if (isLoading()) {
        <fast-spinner [size]="size()" [label]="label()" [inherit]="inherit()" />
      }
    </div>
  `,
})
class StorySpinnerLiveComponent {
  protected readonly isLoading = signal(false);

  readonly size = input<"tiny" | "small" | "medium" | "large">("medium");
  readonly label = input<string | undefined>("Loading results");
  readonly inherit = input<boolean>(false);
}

const meta: Meta<FastSpinnerComponent> = {
  title: "Components/Spinner",
  component: FastSpinnerComponent,
  decorators: [
    moduleMetadata({
      imports: [FastButtonComponent, FastSpinnerComponent, StorySpinnerLiveComponent],
    }),
  ],
  args: {
    size: "medium",
    label: "Loading results",
    inherit: false,
  },
  argTypes: {
    size: { control: "select", options: ["tiny", "small", "medium", "large"] },
    inherit: { control: "boolean" },
    label: { control: "text" },
  },
  render: (args) => ({
    props: { ...args },
    template: `<fast-spinner [size]="size" [label]="label" [inherit]="inherit" />`,
  }),
};

export default meta;
type Story = StoryObj<FastSpinnerComponent>;

/** With a `label` the spinner renders a status region that announces what is loading. */
export const Playground: Story = {};

/**
 * With a `label` the spinner exposes `role="status"` and visually hidden text while hiding the SVG.
 * Passing `[label]="undefined"` marks the spinner purely decorative (`aria-hidden="true"`).
 */
export const Announcement: Story = {
  tags: ["!autodocs"],
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="flex items-center gap-4">
        <fast-spinner [size]="size" [label]="label" [inherit]="inherit" />
        <fast-spinner size="tiny" [label]="undefined" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("Loading results"));
    await expect(status.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await expect(canvasElement.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(2);
    await expect(canvas.getAllByRole("status")).toHaveLength(1);
  },
};

/** Tiny (14px) and small (16px) fit inside buttons or inline labels; medium (20px) and large (32px) stand alone. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-4">
        <fast-spinner size="tiny" [label]="undefined" />
        <fast-spinner size="small" [label]="undefined" />
        <fast-spinner size="medium" [label]="undefined" />
        <fast-spinner size="large" [label]="undefined" />
      </div>
    `,
  }),
};

/** `inherit` draws in the colour of the surrounding text instead of the primary token on a neutral track. */
export const Inherit: Story = {
  render: () => ({
    template: `
      <span class="inline-flex items-center gap-2 text-body-sm text-error-text">
        <fast-spinner size="tiny" [inherit]="true" [label]="undefined" />
        Retrying the connection
      </span>
    `,
  }),
};

/**
 * The status region mounts empty and populates its screen-reader text 100ms later so assistive technologies
 * reliably announce the change when a loading state appears dynamically.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => ({
    props: { ...args },
    template: `<story-spinner-live [size]="size" [label]="label" [inherit]="inherit" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    let textOnArrival: string | null = null;
    const observer = new MutationObserver(() => {
      const region = canvasElement.querySelector("[role='status']");
      if (region && textOnArrival === null) textOnArrival = region.textContent;
    });
    observer.observe(canvasElement, { childList: true, subtree: true, characterData: true });

    await userEvent.click(canvas.getByRole("button", { name: "Load results" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Loading results"));
    observer.disconnect();
    await expect(textOnArrival).toBe("");
  },
};

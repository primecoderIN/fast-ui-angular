import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastButtonComponent, FastImageLightboxComponent, type LightboxImage } from "@primecoderin/fast-ui-angular";

const SAMPLE_SVG = (label: string, fill: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${fill}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="36" font-weight="600">${label}</text></svg>`,
  )}`;

const IMAGES: readonly LightboxImage[] = [
  { src: SAMPLE_SVG("Dashboard Preview", "#00695c"), alt: "Dashboard preview", caption: "Analytics dashboard" },
  { src: SAMPLE_SVG("Theme Studio", "#3730a3"), alt: "Theme studio", caption: "Multi-tenant theme editor" },
  { src: SAMPLE_SVG("Audit Trail", "#9f1239"), alt: "Audit trail", caption: "Enterprise activity log" },
];

@Component({
  selector: "sb-lightbox-host",
  imports: [FastButtonComponent, FastImageLightboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-2">
      <fast-button variant="primary" (clicked)="open.set(true)">Open Lightbox</fast-button>
    </div>
    <fast-image-lightbox [(open)]="open" [images]="images" [(activeIndex)]="activeIndex" />
  `,
})
class LightboxHostComponent {
  protected readonly images = IMAGES;
  protected readonly open = signal(false);
  protected readonly activeIndex = signal(0);
}

const meta: Meta<FastImageLightboxComponent> = {
  title: "Patterns/ImageLightbox",
  component: FastImageLightboxComponent,
  decorators: [moduleMetadata({ imports: [LightboxHostComponent, FastImageLightboxComponent] })],
  render: () => ({ template: `<sb-lightbox-host />` }),
};

export default meta;
type Story = StoryObj<FastImageLightboxComponent>;

/** Modal image viewer with zoom, rotation, thumbnails, and keyboard shortcuts. */
export const Playground: Story = {};

/** Clicking Open opens the modal dialog and allows stepping through images and closing with Escape. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open Lightbox" }));
    const dialog = canvas.getByRole("dialog", { name: "Image gallery" });
    await expect(dialog).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Next image" }));
    await expect(within(dialog).getByText("2 / 3")).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Close gallery" }));
  },
};

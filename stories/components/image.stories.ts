import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, waitFor, within } from "storybook/test";
import { FastImageComponent, type ImageFit, type ImageRadius } from "@primecoderin/fast-ui-angular";

const SAMPLE_SVG = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#007d79"/><circle cx="110" cy="70" r="28" fill="#ffd400"/><path d="M0 150 L95 95 L175 140 L240 105 L320 155 L320 180 L0 180 Z" fill="#00c5c1"/></svg>',
)}`;

const BROKEN_DATA_URI = "data:image/png;base64,invalid";

const RADII: readonly ImageRadius[] = ["none", "sm", "md", "lg", "xl", "pill"];
const FITS: readonly ImageFit[] = ["cover", "contain", "fill"];

const meta: Meta<FastImageComponent> = {
  title: "Components/Image",
  component: FastImageComponent,
  decorators: [moduleMetadata({ imports: [FastImageComponent] })],
  args: {
    src: SAMPLE_SVG,
    alt: "Abstract geometric landscape",
    ratio: undefined,
    radius: "md",
    fit: "cover",
    fallbackText: undefined,
    className: "h-40 w-64",
  },
  argTypes: {
    radius: { control: "select", options: [...RADII] },
    fit: { control: "select", options: ["cover", "contain", "fill", "none", "scale-down"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-image
        [src]="src"
        [alt]="alt"
        [ratio]="ratio"
        [fit]="fit"
        [radius]="radius"
        [fallbackText]="fallbackText"
        [className]="className"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastImageComponent>;

/** Displays an image inside a rounded token frame with fade-in reveal and graceful fallback handling. */
export const Playground: Story = {};

/** Locks the frame to an explicit aspect ratio (`16 / 9`) while filling its container width. */
export const WithRatio: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-80">
        <fast-image [src]="src" [alt]="alt" [ratio]="16 / 9" [radius]="radius" className="w-full" />
      </div>
    `,
  }),
};

/** When `src` is empty or fails to load, the broken-image placeholder and optional `fallbackText` appear instead. */
export const Fallback: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-4">
        <fast-image src="" alt="Missing photo" className="size-24" />
        <fast-image src="" alt="Acme workspace logo" fallbackText="AW" className="size-24" />
      </div>
    `,
  }),
};

/** Corner radius options matching the design system tokens. */
export const Radii: Story = {
  render: () => ({
    props: { src: SAMPLE_SVG, radii: RADII },
    template: `
      <div class="flex flex-wrap items-center gap-4">
        @for (r of radii; track r) {
          <div class="flex flex-col items-center gap-1.5">
            <fast-image [src]="src" [alt]="'Radius ' + r" [radius]="r" className="size-20" />
            <span class="text-caption text-fg-secondary">{{ r }}</span>
          </div>
        }
      </div>
    `,
  }),
};

/** Object-fit modes controlling how images scale inside a square frame. */
export const Fits: Story = {
  render: () => ({
    props: { src: SAMPLE_SVG, fits: FITS },
    template: `
      <div class="flex flex-wrap items-center gap-4">
        @for (f of fits; track f) {
          <div class="flex flex-col items-center gap-1.5">
            <fast-image [src]="src" [alt]="'Fit ' + f" [fit]="f" className="size-24 border border-line" />
            <span class="text-caption text-fg-secondary">{{ f }}</span>
          </div>
        }
      </div>
    `,
  }),
};

/** Verifies loaded images reveal cleanly (`opacity-100`) and broken sources switch to the accessible fallback. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: { validSrc: SAMPLE_SVG, brokenSrc: BROKEN_DATA_URI },
    template: `
      <div class="flex items-center gap-4">
        <fast-image [src]="validSrc" alt="Landscape preview" className="h-24 w-40" />
        <fast-image [src]="brokenSrc" alt="Broken preview" fallbackText="Unavailable" className="h-24 w-40" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const loaded = canvas.getByRole("img", { name: "Landscape preview" });
    await waitFor(() => expect(loaded).toHaveClass("opacity-100"));

    await waitFor(async () => {
      const fallback = canvas.getByRole("img", { name: "Broken preview" });
      await expect(fallback).toHaveTextContent("Unavailable");
    });
  },
};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCarouselComponent } from "@primecoderin/fast-ui-angular";

const SLIDES = [
  { title: "Slide 1 of 3 — Angular Signals", caption: "Native CSS scroll-snap track with reduced-motion support" },
  { title: "Slide 2 of 3 — CDK Overlays", caption: "Portaled popups, menus, and pickers with collision flip" },
  { title: "Slide 3 of 3 — Full RTL & Dark", caption: "161 design tokens mirroring across every layout" },
];

const meta: Meta<FastCarouselComponent> = {
  title: "Patterns/Carousel",
  component: FastCarouselComponent,
  decorators: [moduleMetadata({ imports: [FastCarouselComponent] })],
  render: () => ({
    props: { slides: SLIDES, activeIndex: 0 },
    template: `
      <div class="max-w-lg">
        <ng-template #tpl let-slide>
          <div class="flex h-36 flex-col items-center justify-center gap-1 bg-primary-pale px-6 text-center">
            <span class="text-body font-semibold text-primary-text">{{ slide.title }}</span>
            <span class="text-caption text-fg-secondary">{{ slide.caption }}</span>
          </div>
        </ng-template>
        <fast-carousel [slides]="slides" [slideTemplate]="tpl" [(activeIndex)]="activeIndex" aria-label="Highlights" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCarouselComponent>;

export const Playground: Story = {};

import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastCarouselComponent, type CarouselLabels } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

interface SlideItem {
  readonly label: string;
  readonly bg: string;
}

const SLIDES: readonly SlideItem[] = [
  { label: "Slide 1", bg: "bg-primary-light" },
  { label: "Slide 2", bg: "bg-info-tint" },
  { label: "Slide 3", bg: "bg-success-tint" },
  { label: "Slide 4", bg: "bg-warning-tint" },
];

const LABELS: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  slide: (index: number, total?: number) => `${String(index)} of ${String(total ?? 4)}`,
  goToSlide: (index: number) => `Go to slide ${String(index)}`,
};

@Component({
  selector: "sb-carousel-host",
  imports: [FastCarouselComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-80 flex-col gap-2">
      <ng-template #slideTpl let-item>
        <div
          class="mx-1 flex h-32 items-center justify-center rounded-md text-body font-semibold text-fg"
          [class]="item.bg"
        >
          {{ item.label }}
        </div>
      </ng-template>
      <fast-carousel
        [slides]="slides"
        [slideTemplate]="slideTpl"
        [slidesPerView]="slidesPerView()"
        [loop]="loop()"
        [showIndicators]="showIndicators()"
        [labels]="labels"
        [(activeIndex)]="activeIndex"
        aria-label="Featured"
      />
      <code class="text-caption text-fg-secondary">index: {{ activeIndex() }}</code>
    </div>
  `,
})
class CarouselStoryHostComponent {
  readonly slidesPerView = input<1 | 2 | 3>(1);
  readonly loop = input<boolean>(false);
  readonly showIndicators = input<boolean>(true);

  protected readonly slides = SLIDES;
  protected readonly labels = LABELS;
  protected readonly activeIndex = signal(0);
}

const meta: Meta<FastCarouselComponent<SlideItem>> = {
  title: "Patterns/Carousel",
  component: FastCarouselComponent,
  decorators: [moduleMetadata({ imports: [FastCarouselComponent, CarouselStoryHostComponent] })],
  args: {
    slidesPerView: 1,
    loop: false,
    showIndicators: true,
  },
  argTypes: {
    slidesPerView: { control: "select", options: [1, 2, 3] },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-carousel-host
        [slidesPerView]="slidesPerView"
        [loop]="loop"
        [showIndicators]="showIndicators"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCarouselComponent<SlideItem>>;

/** A scroll-snap carousel region whose slides announce "1 of 4", with focus-preserving Prev/Next buttons and indicator dots. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("region", { name: "Featured" })).toBeVisible();
    await expect(canvas.getAllByRole("group")).toHaveLength(4);
    await expect(canvas.getByRole("group", { name: "2 of 4" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Previous slide" })).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");
  },
};

/** Displays two slides simultaneously (`slidesPerView="2"`), computing one dot for each reachable stop. */
export const TwoAtATime: Story = {
  args: { slidesPerView: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("button", { name: /^Go to slide/ })).toHaveLength(3);
  },
};

/** Hides pagination dots (`[showIndicators]="false"`) while keeping Prev/Next buttons and keyboard scrolling. */
export const WithoutIndicators: Story = {
  args: { showIndicators: false },
};

/** Enables continuous wrapping (`loop="true"`) from the last slide back to the first and vice versa. */
export const Loop: Story = {
  args: { loop: true },
};

/** Tab focuses the scroll track (scrollable with ArrowLeft/ArrowRight, mirrored in RTL) and then the controls below. */
export const Keyboard: Story = {
  ...keyboardFocus('[tabindex="0"]'),
};

/** Prev, Next, and dot buttons snap slides into view and keep `aria-current`, `aria-disabled`, and `activeIndex` in sync. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await waitFor(
      () => expect(canvas.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true"),
      { timeout: 4000 },
    );
    await expect(canvas.getByText("index: 1")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Go to slide 4" }));
    await waitFor(
      () => expect(canvas.getByRole("button", { name: "Next slide" })).toHaveAttribute("aria-disabled", "true"),
      { timeout: 4000 },
    );

    await userEvent.click(canvas.getByRole("button", { name: "Previous slide" }));
    await waitFor(
      () => expect(canvas.getByRole("button", { name: "Go to slide 3" })).toHaveAttribute("aria-current", "true"),
      { timeout: 4000 },
    );
  },
};

/** Pressing Enter on Next at the final stop turns it `aria-disabled` without dropping keyboard focus. */
export const EndInteractions: Story = {
  tags: ["!autodocs"],
  args: { slidesPerView: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next slide" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"), { timeout: 4000 });
    await expect(next).toHaveFocus();
    await expect(canvas.getByText("index: 1")).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true");
  },
};

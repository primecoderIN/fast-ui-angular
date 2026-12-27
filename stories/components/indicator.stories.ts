import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Bell, Mail } from "lucide";
import { expect, within } from "storybook/test";
import {
  FastAvatarComponent,
  FastButtonComponent,
  FastIndicatorComponent,
  type IndicatorPosition,
  type IndicatorTone,
} from "@primecoderin/fast-ui-angular";

const TONES: readonly IndicatorTone[] = [
  "brand",
  "success",
  "warning",
  "error",
  "info",
  "neutral",
  "pending",
  "reserved",
];

const POSITIONS: readonly IndicatorPosition[] = ["top-end", "top-start", "bottom-end", "bottom-start"];

const meta: Meta<FastIndicatorComponent> = {
  title: "Components/Indicator",
  component: FastIndicatorComponent,
  decorators: [
    moduleMetadata({
      imports: [FastAvatarComponent, FastButtonComponent, FastIndicatorComponent],
    }),
  ],
  args: {
    tone: "success",
    position: "bottom-end",
    dot: true,
    count: undefined,
    max: 99,
    pulse: false,
    hidden: false,
    ariaLabel: "Online",
  },
  argTypes: {
    tone: { control: "select", options: [...TONES] },
    position: { control: "select", options: [...POSITIONS] },
    dot: { control: "boolean" },
    pulse: { control: "boolean" },
    hidden: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-indicator
        [count]="count"
        [max]="max"
        [dot]="dot"
        [tone]="tone"
        [position]="position"
        [pulse]="pulse"
        [hidden]="hidden"
        [aria-label]="ariaLabelText"
      >
        <fast-avatar name="Ada Lovelace" size="large" />
      </fast-indicator>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastIndicatorComponent>;

/** A status dot anchored on a logical corner of an avatar. */
export const Playground: Story = {};

/** A numeric count badge anchored over an icon button. */
export const WithCount: Story = {
  render: () => ({
    props: { bellIcon: Bell },
    template: `
      <fast-indicator [count]="3" tone="error" position="top-end" aria-label="3 unread notifications">
        <fast-button variant="secondary" [iconOnly]="true" [icon]="bellIcon" aria-label="Notifications" />
      </fast-indicator>
    `,
  }),
};

/** All eight semantic tones for dots and WCAG AA contrast-verified count badges. */
export const Tones: Story = {
  render: () => ({
    props: { tones: TONES },
    template: `
      <div class="flex flex-wrap items-center gap-6">
        @for (t of tones; track t; let i = $index) {
          <div class="flex flex-col items-center gap-2">
            <fast-indicator [tone]="t" [count]="i + 1" [aria-label]="(i + 1) + ' ' + t">
              <fast-avatar [name]="t" tone="soft" size="large" />
            </fast-indicator>
            <span class="text-caption text-fg-secondary">{{ t }}</span>
          </div>
        }
      </div>
    `,
  }),
};

/** Logical corners mirror automatically in right-to-left layouts. */
export const Positions: Story = {
  render: () => ({
    props: { positions: POSITIONS },
    template: `
      <div class="flex flex-wrap items-center gap-6">
        @for (pos of positions; track pos) {
          <div class="flex flex-col items-center gap-2">
            <fast-indicator [position]="pos" [dot]="true" tone="brand">
              <fast-avatar name="Jane Doe" size="large" tone="soft" />
            </fast-indicator>
            <span class="text-caption text-fg-secondary">{{ pos }}</span>
          </div>
        }
      </div>
    `,
  }),
};

/** `pulse` draws subtle attention to a live dot (honouring reduced motion); `hidden` suppresses the mark without unmounting the child. */
export const PulseAndHidden: Story = {
  render: () => ({
    props: { mailIcon: Mail, bellIcon: Bell },
    template: `
      <div class="flex items-center gap-6">
        <fast-indicator tone="success" [dot]="true" [pulse]="true" aria-label="Live session">
          <fast-button variant="secondary" [iconOnly]="true" [icon]="mailIcon" aria-label="Messages" />
        </fast-indicator>
        <fast-indicator tone="error" [count]="0" [hidden]="true" aria-label="No unread messages">
          <fast-button variant="secondary" [iconOnly]="true" [icon]="bellIcon" aria-label="Alerts" />
        </fast-indicator>
      </div>
    `,
  }),
};

/** Verifies `max` capping (`9+`), screen-reader label rendering, and `hidden` suppression. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: { mailIcon: Mail, bellIcon: Bell },
    template: `
      <div class="flex items-center gap-6">
        <fast-indicator tone="error" [count]="12" [max]="9" aria-label="More than 9 unread messages">
          <fast-button variant="secondary" [iconOnly]="true" [icon]="mailIcon" aria-label="Inbox" />
        </fast-indicator>
        <fast-indicator tone="error" [count]="5" [hidden]="true" aria-label="Hidden alerts">
          <fast-button variant="secondary" [iconOnly]="true" [icon]="bellIcon" aria-label="Muted alerts" />
        </fast-indicator>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("9+")).toBeVisible();
    await expect(canvas.getByText("More than 9 unread messages")).toBeInTheDocument();
    await expect(canvas.queryByText("Hidden alerts")).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Muted alerts" })).toBeVisible();
  },
};

import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastCardComponent, type CardPadding, type CardVariant } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const PADDINGS: readonly CardPadding[] = ["small", "medium", "large", "none"];

@Component({
  selector: "sb-card-clickable",
  imports: [FastCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-2">
      <fast-card [interactive]="true" (activated)="activations.set(activations() + 1)">
        <strong class="text-body font-semibold text-fg">Website redesign</strong>
        <span class="text-body-sm text-fg-secondary">14 tasks · 2 overdue</span>
      </fast-card>
      <code class="text-caption text-fg-secondary">activations: {{ activations() }}</code>
    </div>
  `,
})
class CardClickableHostComponent {
  protected readonly activations = signal(0);
}

const meta: Meta<FastCardComponent> = {
  title: "Patterns/Card",
  component: FastCardComponent,
  decorators: [moduleMetadata({ imports: [FastCardComponent] })],
  args: {
    variant: "standard",
    padding: "medium",
    interactive: false,
  },
  argTypes: {
    padding: { control: "select", options: ["none", "small", "medium", "large"] },
    variant: {
      control: "select",
      options: ["default", "standard", "subtle", "outlined", "elevated", "info", "action"] satisfies CardVariant[],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-90">
        <fast-card [padding]="padding" [variant]="variant" [interactive]="interactive">
          <h3 class="m-0 text-body font-semibold text-fg">Website redesign</h3>
          <p class="m-0 text-body-sm text-fg-secondary">14 tasks · 2 overdue</p>
        </fast-card>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCardComponent>;

/** Default surface card grouping related content with semantic tokens across light, dark, and tenant themes. */
export const Playground: Story = {};

/** Surface hierarchy variants: `standard`, `subtle`, `outlined`, `elevated`, `info`, and `action`. */
export const Variants: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-90 flex-col gap-4">
        <fast-card variant="standard">
          <h3 class="m-0 text-body font-semibold text-fg">Standard</h3>
          <p class="m-0 text-body-sm text-fg-secondary">Primary surface on a light border with subtle elevation.</p>
        </fast-card>
        <fast-card variant="subtle">
          <h3 class="m-0 text-body font-semibold text-fg">Subtle</h3>
          <p class="m-0 text-body-sm text-fg-secondary">Muted faint background for nested or secondary summaries.</p>
        </fast-card>
        <fast-card variant="outlined">
          <h3 class="m-0 text-body font-semibold text-fg">Outlined</h3>
          <p class="m-0 text-body-sm text-fg-secondary">Stronger border contrast without drop shadow.</p>
        </fast-card>
        <fast-card variant="elevated">
          <h3 class="m-0 text-body font-semibold text-fg">Elevated</h3>
          <p class="m-0 text-body-sm text-fg-secondary">Higher shadow level for prominent dashboard modules.</p>
        </fast-card>
        <fast-card variant="action" [interactive]="true">
          <strong class="text-body font-semibold text-fg">Action</strong>
          <span class="text-body-sm text-fg-secondary">Action-shadow card styled to invite activation.</span>
        </fast-card>
      </div>
    `,
  }),
};

/** With `interactive`, the card becomes a focusable `role="button"` that responds to click, Enter, and Space. */
export const Clickable: Story = {
  decorators: [moduleMetadata({ imports: [CardClickableHostComponent] })],
  render: () => ({
    template: `<sb-card-clickable />`,
  }),
};

/** `padding="none"` lets tables or media run edge to edge while `small`, `medium`, and `large` scale spacing cleanly. */
export const Padding: Story = {
  render: () => ({
    props: { paddings: PADDINGS },
    template: `
      <div class="flex max-w-90 flex-col gap-4">
        @for (pad of paddings; track pad) {
          <fast-card [padding]="pad">
            <p class="m-0 text-body-sm text-fg-secondary">padding: {{ pad }}</p>
          </fast-card>
        }
      </div>
    `,
  }),
};

/** Interactive cards enter the Tab order (`role="button"`, `tabindex="0"`) and activate on Enter or Space; static cards are not focusable. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="button"]'),
  decorators: [moduleMetadata({ imports: [CardClickableHostComponent] })],
  render: () => ({
    template: `<sb-card-clickable />`,
  }),
};

/** Click, Enter, and Space each emit `activated` on an interactive card. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [CardClickableHostComponent] })],
  render: () => ({
    template: `<sb-card-clickable />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("button", { name: /^Website redesign/ });
    await userEvent.click(card);
    await expect(canvas.getByText("activations: 1")).toBeVisible();
    await expect(card).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(canvas.getByText("activations: 3")).toBeVisible();
  },
};

import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Tag } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastTagComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "story-removable-tags",
  imports: [FastTagComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-2">
      @for (item of items(); track item) {
        <fast-tag tone="brand" [removable]="true" [removeLabel]="'Remove ' + item" (removed)="remove(item)">
          {{ item }}
        </fast-tag>
      }
    </div>
  `,
})
class StoryRemovableTagsComponent {
  protected readonly items = signal<readonly string[]>(["Design system", "Angular", "Storybook"]);

  protected remove(label: string): void {
    this.items.update((list) => list.filter((item) => item !== label));
  }
}

const meta: Meta<FastTagComponent> = {
  title: "Components/Tag",
  component: FastTagComponent,
  decorators: [moduleMetadata({ imports: [FastTagComponent, StoryRemovableTagsComponent] })],
  args: {
    tone: "neutral",
    size: "medium",
    strong: false,
    removable: false,
    removeLabel: "Remove tag",
  },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "brand", "success", "warning", "error", "info", "pending", "reserved"],
    },
    size: { control: "select", options: ["small", "medium", "large"] },
    strong: { control: "boolean" },
    removable: { control: "boolean" },
    removeLabel: { control: "text" },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <fast-tag
        [tone]="tone"
        [size]="size"
        [strong]="strong"
        [removable]="removable"
        [removeLabel]="removeLabel"
      >
        Acme Inc
      </fast-tag>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTagComponent>;

/** Compact pill tag for categories, metadata, and counters. */
export const Playground: Story = {};

/** Neutral labels a category, brand highlights counts, and semantic tones express status context. */
export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <fast-tag tone="neutral">Acme Inc</fast-tag>
        <fast-tag tone="brand">9 items</fast-tag>
        <fast-tag tone="brand" [strong]="true">24 members</fast-tag>
        <fast-tag tone="success">Verified</fast-tag>
        <fast-tag tone="warning">Beta</fast-tag>
        <fast-tag tone="error">Deprecated</fast-tag>
        <fast-tag tone="info">Release</fast-tag>
        <fast-tag tone="pending">Pending</fast-tag>
        <fast-tag tone="reserved">Reserved</fast-tag>
      </div>
    `,
  }),
};

/** Small, medium (default), and large tag sizes for dense tables through prominent filter summaries. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <fast-tag size="small">Small</fast-tag>
        <fast-tag size="medium">Medium</fast-tag>
        <fast-tag size="large">Large</fast-tag>
      </div>
    `,
  }),
};

/** Tags can include a leading icon and a dismiss button (`removable`) with an accessible `removeLabel`. */
export const WithIconAndRemovable: Story = {
  render: () => ({
    props: { tagIcon: Tag },
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <fast-tag tone="brand" [icon]="tagIcon">v2.4</fast-tag>
        <fast-tag tone="neutral" [icon]="tagIcon" [removable]="true" removeLabel="Remove frontend">Frontend</fast-tag>
        <fast-tag tone="info" [removable]="true" removeLabel="Remove accessibility">Accessibility</fast-tag>
      </div>
    `,
  }),
};

/** Tab reaches the dismiss button on a removable tag and Enter or Space triggers `removed`. */
export const Keyboard: Story = {
  args: { removable: true, removeLabel: "Remove Acme Inc" },
  ...keyboardFocus("button"),
};

/** Clicking a tag's remove button emits `removed` so the caller can drop the item from the list. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({ template: `<story-removable-tags />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Angular")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Angular" }));
    await expect(canvas.queryByText("Angular")).not.toBeInTheDocument();
    await expect(canvas.getByText("Design system")).toBeVisible();
  },
};

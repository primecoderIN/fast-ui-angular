import { ChangeDetectionStrategy, Component, computed, input, viewChild, type TemplateRef } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import {
  FastDescriptionListComponent,
  FastLinkComponent,
  type DescriptionListItem,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "sb-description-list-host",
  imports: [FastDescriptionListComponent, FastLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #customerTpl>
      <fast-link href="#ada">Ada Lovelace</fast-link>
    </ng-template>
    <div [class]="containerClass()">
      <fast-description-list
        [items]="items()"
        [columns]="columns()"
        [orientation]="orientation()"
        [divided]="divided()"
      />
    </div>
  `,
})
class DescriptionListStoryHostComponent {
  readonly columns = input<1 | 2 | 3>(1);
  readonly orientation = input<"vertical" | "stacked" | "horizontal">("stacked");
  readonly divided = input<boolean>(false);

  private readonly customerTpl = viewChild<TemplateRef<unknown>>("customerTpl");

  protected readonly containerClass = computed(() => (this.columns() === 1 ? "max-w-110" : "max-w-2xl"));

  protected readonly items = computed<readonly DescriptionListItem[]>(() => [
    { term: "Order", description: "#1042" },
    { term: "Status", description: "Shipped" },
    { term: "Placed", description: "24 October 2026" },
    { term: "Customer", description: "Ada Lovelace", descriptionTemplate: this.customerTpl() },
  ]);
}

const meta: Meta<FastDescriptionListComponent> = {
  title: "Patterns/DescriptionList",
  component: FastDescriptionListComponent,
  decorators: [moduleMetadata({ imports: [FastDescriptionListComponent, DescriptionListStoryHostComponent] })],
  args: {
    columns: 1,
    orientation: "stacked",
    divided: false,
  },
  argTypes: {
    columns: { control: "select", options: [1, 2, 3] },
    orientation: { control: "select", options: ["stacked", "horizontal", "vertical"] },
  },
  render: (args) => ({
    props: args,
    template: `<sb-description-list-host [columns]="columns" [orientation]="orientation" [divided]="divided" />`,
  }),
};

export default meta;
type Story = StoryObj<FastDescriptionListComponent>;

/** Semantic `<dl>` pairing each `<dt>` term with its `<dd>` value, supporting custom rich templates such as inline links. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("term")).toHaveLength(4);
    await expect(canvas.getAllByRole("definition")).toHaveLength(4);
  },
};

/** `orientation="horizontal"` places terms beside their descriptions in an aligned 1:2 grid with row dividers. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", divided: true },
};

/** Stacked key-value rows separated by crisp hairline borders (`divided="true"`). */
export const WithDividers: Story = {
  args: { orientation: "stacked", divided: true },
};

/** Two-column responsive grid (`columns="2"`) suited for order and profile summary cards. */
export const TwoColumns: Story = {
  args: { columns: 2, divided: true },
};

/** Three-column responsive grid (`columns="3"`) collapsing cleanly to one column on small viewports. */
export const ThreeColumns: Story = {
  args: { columns: 3, divided: true },
};

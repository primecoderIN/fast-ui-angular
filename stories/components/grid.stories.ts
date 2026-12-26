import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastGridComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastGridComponent> = {
  title: "Components/Grid",
  component: FastGridComponent,
  decorators: [moduleMetadata({ imports: [FastGridComponent] })],
  args: { columns: 3, gap: 4 },
  render: (args) => ({
    props: args,
    template: `
      <fast-grid [columns]="columns" [gap]="gap">
        <div class="rounded-md border border-line bg-surface p-4 text-center text-body-sm">Item 1</div>
        <div class="rounded-md border border-line bg-surface p-4 text-center text-body-sm">Item 2</div>
        <div class="rounded-md border border-line bg-surface p-4 text-center text-body-sm">Item 3</div>
        <div class="rounded-md border border-line bg-surface p-4 text-center text-body-sm">Item 4</div>
        <div class="rounded-md border border-line bg-surface p-4 text-center text-body-sm">Item 5</div>
        <div class="rounded-md border border-line bg-surface p-4 text-center text-body-sm">Item 6</div>
      </fast-grid>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastGridComponent>;

export const Playground: Story = {};
export const TwoColumns: Story = { args: { columns: 2, gap: 3 } };

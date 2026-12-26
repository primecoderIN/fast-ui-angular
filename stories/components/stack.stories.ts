import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastStackComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastStackComponent> = {
  title: "Components/Stack",
  component: FastStackComponent,
  decorators: [moduleMetadata({ imports: [FastStackComponent] })],
  args: { direction: "vertical", gap: 3 },
  argTypes: { direction: { control: "select", options: ["vertical", "horizontal"] } },
  render: (args) => ({
    props: args,
    template: `
      <fast-stack [direction]="direction" [gap]="gap">
        <div class="rounded-md border border-line bg-surface px-4 py-2 text-body-sm">First</div>
        <div class="rounded-md border border-line bg-surface px-4 py-2 text-body-sm">Second</div>
        <div class="rounded-md border border-line bg-surface px-4 py-2 text-body-sm">Third</div>
      </fast-stack>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastStackComponent>;

export const Playground: Story = {};
export const Horizontal: Story = { args: { direction: "horizontal", gap: 4 } };

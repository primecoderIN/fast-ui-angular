import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastContainerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastContainerComponent> = {
  title: "Components/Container",
  component: FastContainerComponent,
  decorators: [moduleMetadata({ imports: [FastContainerComponent] })],
  args: { size: "default" },
  argTypes: { size: { control: "select", options: ["narrow", "default", "wide", "full"] } },
  render: (args) => ({
    props: args,
    template: `
      <fast-container [size]="size" className="rounded-lg border border-dashed border-line-strong bg-faint py-6 text-center text-body-sm text-fg-secondary">
        Container ({{ size }})
      </fast-container>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastContainerComponent>;

export const Playground: Story = {};
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-3">
        <fast-container size="narrow" className="rounded-md border border-line bg-subtle py-3 text-center text-caption">narrow</fast-container>
        <fast-container size="default" className="rounded-md border border-line bg-subtle py-3 text-center text-caption">default</fast-container>
        <fast-container size="wide" className="rounded-md border border-line bg-subtle py-3 text-center text-caption">wide</fast-container>
      </div>
    `,
  }),
};

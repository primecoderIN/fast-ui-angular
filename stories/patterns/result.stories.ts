import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastResultComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastResultComponent> = {
  title: "Patterns/Result",
  component: FastResultComponent,
  decorators: [moduleMetadata({ imports: [FastResultComponent] })],
  args: {
    status: "success",
    title: "Migration verified",
    description: "Zero breaking tokens found across all 166 components.",
  },
  argTypes: { status: { control: "select", options: ["success", "warning", "error", "info"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-lg"><fast-result [status]="status" [title]="title" [description]="description" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastResultComponent>;

export const Playground: Story = {};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastStateIconComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastStateIconComponent> = {
  title: "Components/StateIcon",
  component: FastStateIconComponent,
  decorators: [moduleMetadata({ imports: [FastStateIconComponent] })],
  args: { tone: "success" },
  argTypes: { tone: { control: "select", options: ["success", "warning", "error", "info"] } },
  render: (args) => ({
    props: args,
    template: `<fast-state-icon [tone]="tone" />`,
  }),
};

export default meta;
type Story = StoryObj<FastStateIconComponent>;

export const Playground: Story = {};

export const AllTones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-state-icon tone="success" />
        <fast-state-icon tone="warning" />
        <fast-state-icon tone="error" />
        <fast-state-icon tone="info" />
      </div>
    `,
  }),
};

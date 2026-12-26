import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastCardComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastCardComponent> = {
  title: "Patterns/Card",
  component: FastCardComponent,
  decorators: [moduleMetadata({ imports: [FastCardComponent] })],
  args: { padding: "medium", variant: "default" },
  argTypes: {
    padding: { control: "select", options: ["none", "small", "medium", "large"] },
    variant: { control: "select", options: ["default", "subtle"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-card [padding]="padding" [variant]="variant" className="max-w-md">
        <h3 class="m-0 text-h4 text-fg">Card title</h3>
        <p class="m-0 text-body-sm text-fg-secondary">Surfaces adapt automatically across light, dark, and tenant themes.</p>
      </fast-card>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCardComponent>;

export const Playground: Story = {};

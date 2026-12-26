import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSpinnerComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSpinnerComponent> = {
  title: "Components/Spinner",
  component: FastSpinnerComponent,
  decorators: [moduleMetadata({ imports: [FastSpinnerComponent] })],
  args: { size: "medium", label: "Loading results" },
  argTypes: { size: { control: "select", options: ["small", "medium", "large"] } },
  render: (args) => ({
    props: args,
    template: `<fast-spinner [size]="size" [label]="label" />`,
  }),
};

export default meta;
type Story = StoryObj<FastSpinnerComponent>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <fast-spinner size="small" label="Small" />
        <fast-spinner size="medium" label="Medium" />
        <fast-spinner size="large" label="Large" />
      </div>
    `,
  }),
};

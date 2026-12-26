import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTagComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTagComponent> = {
  title: "Components/Tag",
  component: FastTagComponent,
  decorators: [moduleMetadata({ imports: [FastTagComponent] })],
  args: { tone: "brand", size: "medium", strong: false },
  argTypes: {
    tone: { control: "select", options: ["brand", "success", "warning", "error", "info", "neutral", "reserved"] },
    size: { control: "select", options: ["small", "medium"] },
  },
  render: (args) => ({
    props: args,
    template: `<fast-tag [tone]="tone" [size]="size" [strong]="strong">Angular 22</fast-tag>`,
  }),
};

export default meta;
type Story = StoryObj<FastTagComponent>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <fast-tag tone="brand">Brand</fast-tag>
        <fast-tag tone="success">Success</fast-tag>
        <fast-tag tone="warning">Warning</fast-tag>
        <fast-tag tone="error">Error</fast-tag>
        <fast-tag tone="info">Info</fast-tag>
        <fast-tag tone="reserved">Reserved</fast-tag>
        <fast-tag tone="neutral">Neutral</fast-tag>
      </div>
    `,
  }),
};

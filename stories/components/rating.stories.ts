import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastRatingComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastRatingComponent> = {
  title: "Components/Rating",
  component: FastRatingComponent,
  decorators: [moduleMetadata({ imports: [FastRatingComponent] })],
  args: { value: 4, max: 5, readOnly: false },
  render: (args) => ({
    props: args,
    template: `<fast-rating [(value)]="value" [max]="max" [readOnly]="readOnly" aria-label="Rating" />`,
  }),
};

export default meta;
type Story = StoryObj<FastRatingComponent>;

export const Playground: Story = {};
export const ReadOnly: Story = { args: { value: 3, readOnly: true } };

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTagsInputComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTagsInputComponent> = {
  title: "Patterns/TagsInput",
  component: FastTagsInputComponent,
  decorators: [moduleMetadata({ imports: [FastTagsInputComponent] })],
  args: { value: ["design-system", "angular"], placeholder: "Add tag and press Enter" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-tags-input [(value)]="value" [placeholder]="placeholder" aria-label="Tags" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTagsInputComponent>;

export const Playground: Story = {};

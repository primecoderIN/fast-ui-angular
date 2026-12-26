import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSearchInputComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSearchInputComponent> = {
  title: "Patterns/SearchInput",
  component: FastSearchInputComponent,
  decorators: [moduleMetadata({ imports: [FastSearchInputComponent] })],
  args: { value: "", placeholder: "Search components..." },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-search-input [(value)]="value" [placeholder]="placeholder" aria-label="Search components" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastSearchInputComponent>;

export const Playground: Story = {};

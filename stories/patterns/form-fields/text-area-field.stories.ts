import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTextAreaFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTextAreaFieldComponent> = {
  title: "Patterns/Form fields/TextAreaField",
  component: FastTextAreaFieldComponent,
  decorators: [moduleMetadata({ imports: [FastTextAreaFieldComponent] })],
  args: { label: "Bio", value: "Building accessible Angular apps.", rows: 3, maxLength: 160, showCount: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-text-area-field [label]="label" [(value)]="value" [rows]="rows" [maxLength]="maxLength" [showCount]="showCount" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTextAreaFieldComponent>;

export const Playground: Story = {};

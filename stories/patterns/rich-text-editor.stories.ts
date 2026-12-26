import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastRichTextEditorComponent } from "@primecoderin/fast-ui-angular/editor";

const meta: Meta<FastRichTextEditorComponent> = {
  title: "Patterns/RichTextEditor",
  component: FastRichTextEditorComponent,
  decorators: [moduleMetadata({ imports: [FastRichTextEditorComponent] })],
  args: {
    value:
      "<h2>Angular + TipTap</h2><p>Edit this rich text with <strong>bold</strong>, <em>italic</em>, links, and lists.</p>",
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-rich-text-editor [(value)]="value" aria-label="Release notes" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastRichTextEditorComponent>;

export const Playground: Story = {};

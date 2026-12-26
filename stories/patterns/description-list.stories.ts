import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastDescriptionListComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { term: "Angular", description: "19 – 22 (Zoneless & SSR)" },
  { term: "Styling", description: "Tailwind CSS 4 + 161 tokens" },
  { term: "Primitives", description: "Angular CDK A11y & Bidi" },
  { term: "AI Support", description: "MCP Server + llms.txt" },
];

const meta: Meta<FastDescriptionListComponent> = {
  title: "Patterns/DescriptionList",
  component: FastDescriptionListComponent,
  decorators: [moduleMetadata({ imports: [FastDescriptionListComponent] })],
  args: { items: ITEMS, columns: 2, divided: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-description-list [items]="items" [columns]="columns" [divided]="divided" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastDescriptionListComponent>;

export const Playground: Story = {};

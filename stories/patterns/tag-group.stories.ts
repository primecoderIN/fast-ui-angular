import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTagGroupComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { id: "1", label: "Angular 22", tone: "brand" as const },
  { id: "2", label: "Zoneless", tone: "success" as const },
  { id: "3", label: "WCAG AA", tone: "info" as const },
  { id: "4", label: "RTL", tone: "reserved" as const },
  { id: "5", label: "SSR", tone: "neutral" as const },
  { id: "6", label: "CDK", tone: "neutral" as const },
];

const meta: Meta<FastTagGroupComponent> = {
  title: "Patterns/TagGroup",
  component: FastTagGroupComponent,
  decorators: [moduleMetadata({ imports: [FastTagGroupComponent] })],
  args: { items: ITEMS, maxVisible: 4 },
  render: (args) => ({
    props: args,
    template: `<fast-tag-group [items]="items" [maxVisible]="maxVisible" />`,
  }),
};

export default meta;
type Story = StoryObj<FastTagGroupComponent>;

export const Playground: Story = {};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTreeViewComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  {
    id: "pkg",
    label: "projects/fast-ui",
    children: [
      { id: "src", label: "src/ (130 components)" },
      { id: "forms", label: "forms/ (28 components)" },
      { id: "signals", label: "signals/ (29 utilities)" },
    ],
  },
];

const meta: Meta<FastTreeViewComponent> = {
  title: "Patterns/TreeView",
  component: FastTreeViewComponent,
  decorators: [moduleMetadata({ imports: [FastTreeViewComponent] })],
  args: { items: ITEMS, selectedId: "src", expandedIds: ["pkg"] },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><fast-tree-view [items]="items" [(selectedId)]="selectedId" [(expandedIds)]="expandedIds" aria-label="Repository structure" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTreeViewComponent>;

export const Playground: Story = {};

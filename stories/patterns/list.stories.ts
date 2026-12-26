import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastListComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { id: "l1", title: "Tokens & Theming", description: "161 CSS variables", meta: "Core" },
  { id: "l2", title: "Reactive Forms", description: "28 Form*Field wrappers", meta: "/forms" },
  { id: "l3", title: "Signals", description: "29 SSR-safe utilities", meta: "/signals" },
];

const meta: Meta<FastListComponent> = {
  title: "Patterns/List",
  component: FastListComponent,
  decorators: [moduleMetadata({ imports: [FastListComponent] })],
  args: { items: ITEMS, selectedId: "l1", dense: false },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-list [items]="items" [(selectedId)]="selectedId" [dense]="dense" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastListComponent>;

export const Playground: Story = {};
export const Dense: Story = { args: { dense: true } };

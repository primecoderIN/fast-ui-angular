import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastNavigationMenuComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { id: "docs", label: "Guides", href: "#docs", current: true },
  {
    id: "entries",
    label: "Entries",
    links: [
      { id: "e1", label: "Reactive Forms (/forms)", description: "28 typed FormControl fields", href: "#forms" },
      { id: "e2", label: "Signals (/signals)", description: "29 SSR-safe utilities", href: "#signals" },
    ],
  },
];

const meta: Meta<FastNavigationMenuComponent> = {
  title: "Patterns/NavigationMenu",
  component: FastNavigationMenuComponent,
  decorators: [moduleMetadata({ imports: [FastNavigationMenuComponent] })],
  args: { items: ITEMS },
  render: (args) => ({
    props: args,
    template: `<fast-navigation-menu [items]="items" />`,
  }),
};

export default meta;
type Story = StoryObj<FastNavigationMenuComponent>;

export const Playground: Story = {};

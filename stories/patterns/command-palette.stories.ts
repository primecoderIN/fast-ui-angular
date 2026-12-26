import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Search } from "lucide";
import { FastButtonComponent, FastCommandPaletteComponent } from "@primecoderin/fast-ui-angular";

const GROUPS = [
  {
    id: "nav",
    heading: "Quick Actions",
    items: [
      { id: "c1", label: "Switch to Dark Mode", shortcut: "D", onSelect: () => {} },
      { id: "c2", label: "Copy Install Command", shortcut: "I", onSelect: () => {} },
    ],
  },
];

const meta: Meta<FastCommandPaletteComponent> = {
  title: "Patterns/CommandPalette",
  component: FastCommandPaletteComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastCommandPaletteComponent] })],
  args: { open: false, groups: GROUPS },
  render: (args) => ({
    props: { ...args, searchIcon: Search },
    template: `
      <fast-button variant="secondary" [icon]="searchIcon" (clicked)="open = true">Open command palette</fast-button>
      <fast-command-palette [(open)]="open" [groups]="groups" />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCommandPaletteComponent>;

export const Playground: Story = {};

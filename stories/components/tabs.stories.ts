import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTabsComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { id: "overview", label: "Overview", content: "Logical CSS utilities automatically flip borders in RTL." },
  { id: "keyboard", label: "Keyboard", content: "ArrowRight, ArrowLeft, Home, and End navigate tabs." },
  { id: "a11y", label: "Accessibility", content: "ARIA tablist, tab, and tabpanel roles wired automatically." },
];

const meta: Meta<FastTabsComponent> = {
  title: "Components/Tabs",
  component: FastTabsComponent,
  decorators: [moduleMetadata({ imports: [FastTabsComponent] })],
  args: { items: ITEMS, value: "overview" },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xl"><fast-tabs [items]="items" [(value)]="value" aria-label="Component tabs" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTabsComponent>;

export const Playground: Story = {};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAccordionComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  {
    id: "a1",
    title: "Does it require Zone.js?",
    content: "No — every component uses Signals and OnPush, running cleanly with provideZonelessChangeDetection().",
  },
  {
    id: "a2",
    title: "Does it require Tailwind CSS in consuming apps?",
    content: "No — import @primecoderin/fast-ui-angular/styles.css for a ready-made stylesheet.",
  },
  {
    id: "a3",
    title: "Does it support SSR and RTL?",
    content: "Yes — all 166 components are SSR-safe and mirror layouts with logical CSS utilities.",
  },
];

const meta: Meta<FastAccordionComponent> = {
  title: "Patterns/Accordion",
  component: FastAccordionComponent,
  decorators: [moduleMetadata({ imports: [FastAccordionComponent] })],
  args: { items: ITEMS },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xl"><fast-accordion [items]="items" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastAccordionComponent>;

export const Playground: Story = {};

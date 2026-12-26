import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastBreadcrumbsComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { label: "Docs", href: "#docs" },
  { label: "Components", href: "#components" },
  { label: "Breadcrumbs" },
];

const meta: Meta<FastBreadcrumbsComponent> = {
  title: "Patterns/Breadcrumbs",
  component: FastBreadcrumbsComponent,
  decorators: [moduleMetadata({ imports: [FastBreadcrumbsComponent] })],
  args: { items: ITEMS },
  render: (args) => ({
    props: args,
    template: `<fast-breadcrumbs [items]="items" />`,
  }),
};

export default meta;
type Story = StoryObj<FastBreadcrumbsComponent>;

export const Playground: Story = {};

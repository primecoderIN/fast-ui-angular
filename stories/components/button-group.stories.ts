import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Save, Trash2 } from "lucide";
import { FastButtonComponent, FastButtonGroupComponent, FastSplitButtonComponent } from "@primecoderin/fast-ui-angular";

const SPLIT_ITEMS = [
  { id: "draft", label: "Save as draft" },
  { id: "publish", label: "Save & publish" },
  { id: "discard", label: "Discard", icon: Trash2, destructive: true },
];

const meta: Meta<FastButtonGroupComponent> = {
  title: "Components/ButtonGroup",
  component: FastButtonGroupComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastButtonGroupComponent, FastSplitButtonComponent] })],
  args: { orientation: "horizontal" },
  argTypes: { orientation: { control: "select", options: ["horizontal", "vertical"] } },
  render: (args) => ({
    props: args,
    template: `
      <fast-button-group [orientation]="orientation" aria-label="View density">
        <fast-button variant="secondary">Compact</fast-button>
        <fast-button variant="secondary">Default</fast-button>
        <fast-button variant="secondary">Comfortable</fast-button>
      </fast-button-group>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastButtonGroupComponent>;

export const Playground: Story = {};

export const Vertical: Story = { args: { orientation: "vertical" } };

export const SplitButton: Story = {
  render: () => ({
    props: { saveIcon: Save, items: SPLIT_ITEMS },
    template: `
      <fast-split-button
        variant="primary"
        label="Save"
        [icon]="saveIcon"
        menuLabel="More save options"
        [items]="items"
      />
    `,
  }),
};

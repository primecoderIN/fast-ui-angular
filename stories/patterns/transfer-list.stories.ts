import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTransferListComponent } from "@primecoderin/fast-ui-angular";

const ITEMS = [
  { id: "dark", label: "Dark Mode" },
  { id: "rtl", label: "RTL Mirroring" },
  { id: "mcp", label: "MCP Server" },
  { id: "svg", label: "Pure SVG Charts" },
];

const meta: Meta<FastTransferListComponent> = {
  title: "Patterns/TransferList",
  component: FastTransferListComponent,
  decorators: [moduleMetadata({ imports: [FastTransferListComponent] })],
  args: { items: ITEMS, value: ["dark", "rtl"] },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-transfer-list [items]="items" [(value)]="value" aria-label="Enabled features" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTransferListComponent>;

export const Playground: Story = {};

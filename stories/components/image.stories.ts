import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastImageComponent } from "@primecoderin/fast-ui-angular";

const BANNER_SRC =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 220'%3E%3Crect width='600' height='220' fill='%230f172a'/%3E%3Ccircle cx='140' cy='110' r='60' fill='%2300c5c1' opacity='0.85'/%3E%3Ccircle cx='460' cy='110' r='44' fill='%23f59e0b' opacity='0.85'/%3E%3Ctext x='215' y='118' fill='%23f8fafc' font-family='sans-serif' font-size='22' font-weight='700'%3Efast-ui-angular%3C/text%3E%3C/svg%3E";

const meta: Meta<FastImageComponent> = {
  title: "Components/Image",
  component: FastImageComponent,
  decorators: [moduleMetadata({ imports: [FastImageComponent] })],
  args: { src: BANNER_SRC, alt: "Fast UI Angular banner preview", radius: "md" },
  argTypes: { radius: { control: "select", options: ["none", "sm", "md", "lg", "full"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-lg"><fast-image [src]="src" [alt]="alt" [radius]="radius" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastImageComponent>;

export const Playground: Story = {};

import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastLinkComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastLinkComponent> = {
  title: "Components/Link",
  component: FastLinkComponent,
  decorators: [moduleMetadata({ imports: [FastLinkComponent] })],
  args: { href: "https://angular.dev", underline: "hover", external: false },
  argTypes: { underline: { control: "select", options: ["always", "hover", "none"] } },
  render: (args) => ({
    props: args,
    template: `<fast-link [href]="href" [underline]="underline" [external]="external">Angular documentation</fast-link>`,
  }),
};

export default meta;
type Story = StoryObj<FastLinkComponent>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4 text-body-sm">
        <fast-link href="#a" underline="hover">Hover underline</fast-link>
        <fast-link href="#b" underline="always">Always underlined</fast-link>
        <fast-link href="https://angular.dev" [external]="true" underline="always">External link</fast-link>
      </div>
    `,
  }),
};

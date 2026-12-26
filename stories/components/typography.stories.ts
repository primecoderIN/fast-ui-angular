import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTypographyComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTypographyComponent> = {
  title: "Components/Typography",
  component: FastTypographyComponent,
  decorators: [moduleMetadata({ imports: [FastTypographyComponent] })],
  args: { variant: "h2", tone: "default" },
  argTypes: {
    variant: {
      control: "select",
      options: ["display", "h1", "h2", "h3", "h4", "body-lg", "body", "body-sm", "caption", "tiny"],
    },
    tone: { control: "select", options: ["default", "secondary", "tertiary", "brand"] },
  },
  render: (args) => ({
    props: args,
    template: `<fast-typography [variant]="variant" [tone]="tone">Accessible Angular UI</fast-typography>`,
  }),
};

export default meta;
type Story = StoryObj<FastTypographyComponent>;

export const Playground: Story = {};

export const Scale: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-2">
        <fast-typography variant="display" as="div">Display 48</fast-typography>
        <fast-typography variant="h1" as="h1">Heading 1</fast-typography>
        <fast-typography variant="h2" as="h2">Heading 2</fast-typography>
        <fast-typography variant="h3" as="h3">Heading 3</fast-typography>
        <fast-typography variant="body">Body copy rendered with Inter.</fast-typography>
        <fast-typography variant="body-sm" tone="secondary">Secondary supporting text.</fast-typography>
        <fast-typography variant="caption" tone="tertiary">Caption text.</fast-typography>
      </div>
    `,
  }),
};

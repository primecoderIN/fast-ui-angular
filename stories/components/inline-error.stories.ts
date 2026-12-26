import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastInlineErrorComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastInlineErrorComponent> = {
  title: "Components/InlineError",
  component: FastInlineErrorComponent,
  decorators: [moduleMetadata({ imports: [FastInlineErrorComponent] })],
  args: { message: "Please enter a valid email address." },
  render: (args) => ({
    props: args,
    template: `<fast-inline-error [message]="message" />`,
  }),
};

export default meta;
type Story = StoryObj<FastInlineErrorComponent>;

export const Playground: Story = {};

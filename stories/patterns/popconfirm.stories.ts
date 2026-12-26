import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastPopconfirmComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastPopconfirmComponent> = {
  title: "Patterns/Popconfirm",
  component: FastPopconfirmComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastPopconfirmComponent] })],
  args: {
    title: "Delete snapshot?",
    description: "This action cannot be undone.",
    confirmLabel: "Delete",
    cancelLabel: "Keep",
    tone: "warning",
  },
  argTypes: { tone: { control: "select", options: ["warning", "danger", "info"] } },
  render: (args) => ({
    props: args,
    template: `
      <fast-popconfirm [title]="title" [description]="description" [confirmLabel]="confirmLabel" [cancelLabel]="cancelLabel" [tone]="tone">
        <fast-button slot="trigger" variant="destructive">Delete snapshot</fast-button>
      </fast-popconfirm>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastPopconfirmComponent>;

export const Playground: Story = {};

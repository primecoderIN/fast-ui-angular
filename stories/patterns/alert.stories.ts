import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAlertComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastAlertComponent> = {
  title: "Patterns/Alert",
  component: FastAlertComponent,
  decorators: [moduleMetadata({ imports: [FastAlertComponent] })],
  args: {
    tone: "info",
    title: "Build passed",
    description: "All 7 APF entry points compiled cleanly.",
    dismissible: false,
  },
  argTypes: { tone: { control: "select", options: ["success", "warning", "error", "info", "neutral"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xl"><fast-alert [tone]="tone" [title]="title" [description]="description" [dismissible]="dismissible" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastAlertComponent>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-xl flex-col gap-3">
        <fast-alert tone="success" title="Success" description="Deployment completed." />
        <fast-alert tone="info" title="Information" description="Scheduled maintenance tonight." />
        <fast-alert tone="warning" title="Warning" description="Quota is at 85%." [dismissible]="true" />
        <fast-alert tone="error" title="Error" description="Payment method declined." />
      </div>
    `,
  }),
};

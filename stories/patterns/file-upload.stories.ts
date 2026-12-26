import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastFileUploadComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastFileUploadComponent> = {
  title: "Patterns/FileUpload",
  component: FastFileUploadComponent,
  decorators: [moduleMetadata({ imports: [FastFileUploadComponent] })],
  args: { multiple: true },
  render: (args) => ({
    props: { ...args, files: [] as File[] },
    template: `<div class="max-w-lg"><fast-file-upload [(files)]="files" [multiple]="multiple" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastFileUploadComponent>;

export const Playground: Story = {};
